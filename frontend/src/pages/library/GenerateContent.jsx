import { useState } from 'react'
import { Button, FormField, Textarea } from '../../components/ui/index.js'
import { apiFetch, assetUrl } from '../../api.js'

/**
 * Prompt box on the Add Content page. Asks the server to find the text online
 * with DeepSeek and hands the result to the form for the admin to check.
 *
 * It sits inside the content form, so its button must stay type="button".
 */
function GenerateContent({ onGenerated }) {
    const [prompt, setPrompt] = useState('')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const [result, setResult] = useState(null)

    const generate = async () => {
        if (!prompt.trim()) {
            setError('Enter a prompt first.')
            return
        }

        setError('')
        setResult(null)
        setBusy(true)
        try {
            const response = await apiFetch('/admin/ai/generate-content', {
                method: 'POST',
                body: JSON.stringify({ prompt: prompt.trim() }),
            })
            const data = await response.json()
            if (!data.success) {
                setError(data.message || 'Failed to generate content.')
                return
            }
            setResult(data)
            onGenerated(data)
        } catch {
            setError('No answer from the server. A long request may have timed out; try again.')
        } finally {
            setBusy(false)
        }
    }

    const created = result
        ? [
              result.category.created && `category "${result.category.name}"`,
              result.subcategory.created && `subcategory "${result.subcategory.name}"`,
          ].filter(Boolean)
        : []

    return (
        <div>
            <FormField
                label="Generate with AI"
                id="content-ai-prompt"
                hint="Say what you want, and the language. e.g. Kanda Sashti Kavasam in Tamil"
            >
                <Textarea
                    id="content-ai-prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe the content to find..."
                    rows={2}
                    disabled={busy}
                />
            </FormField>

            <div className="demo__gap" />
            <Button type="button" onClick={generate} loading={busy}>
                Generate content
            </Button>

            {busy && <p className="demo__subtitle">Searching online. This can take a minute or two...</p>}
            {error && (
                <p className="demo__subtitle" role="alert" style={{ color: '#ef4444' }}>
                    {error}
                </p>
            )}

            {result && (
                <div role="status">
                    <p className="demo__subtitle">
                        Form filled. AI can get sacred text wrong, so check every line against a trusted
                        source before saving.
                    </p>
                    {created.length > 0 && (
                        <p className="demo__subtitle">Created new {created.join(' and ')}.</p>
                    )}
                    {result.image && (
                        <p className="demo__subtitle">
                            <img
                                src={assetUrl(result.image.image_url)}
                                alt=""
                                width="120"
                                height="120"
                                style={{ display: 'block', marginBottom: 6 }}
                            />
                            Added this picture to {result.subcategory.name}, from{' '}
                            <a href={result.image.photo_page} target="_blank" rel="noreferrer">
                                this photo
                            </a>
                            . If it does not suit, change it on the Subcategories page.
                        </p>
                    )}
                    {result.sources.length > 0 && (
                        <ul className="demo__subtitle">
                            {result.sources.map((source) => (
                                <li key={source.url}>
                                    <a href={source.url} target="_blank" rel="noreferrer">
                                        {source.title}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
            <div className="demo__gap" />
        </div>
    )
}

export default GenerateContent
