import { useCallback, useEffect, useMemo, useState } from 'react'
import { Badge, Button, Card, FormField, Input, Modal, Select, Table, Textarea } from '../../components/ui/index.js'
import { apiFetch } from '../../api.js'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const TITHIS = ['Prathama', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi']
const tithiName = (n) => {
    if (n === 15) return 'Shukla Pournami (15)'
    if (n === 30) return 'Amavasya (30)'
    const inPaksha = n <= 15 ? n : n - 15
    return `${n <= 15 ? 'Shukla' : 'Krishna'} ${TITHIS[inPaksha - 1]} (${n})`
}
const NAKSHATRAS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati']
const TAMIL_MONTHS = ['Chithirai', 'Vaikasi', 'Aani', 'Aadi', 'Aavani', 'Purattasi', 'Aippasi', 'Karthigai', 'Margazhi', 'Thai', 'Maasi', 'Panguni']
const LANGUAGES = [
    { value: 'ta', label: 'தமிழ் (Tamil)' },
    { value: 'hi', label: 'हिन्दी (Hindi)' },
    { value: 'te', label: 'తెలుగు (Telugu)' },
    { value: 'ml', label: 'മലയാളം (Malayalam)' },
]

const options = (names, first = 0, none = 'Any') => [
    { value: '', label: none },
    ...names.map((label, i) => ({ value: String(i + first), label })),
]
const TITHI_OPTIONS = [{ value: '', label: 'Any' }, ...Array.from({ length: 30 }, (_, i) => ({ value: String(i + 1), label: tithiName(i + 1) }))]

const EMPTY = {
    id: null, title: '', deity: '', summary: '', duration_minutes: '', status: 'draft',
    weekday: '', tithi: '', nakshatra: '', tamil_month: '', tamil_day: '', on_date: '',
    materials: '', steps: [{ title: '', detail: '' }], bhajans: [], translations: {},
}

/** A row from the server, or a generated draft, as the form edits it. */
const toForm = (g) => ({
    ...EMPTY,
    ...g,
    duration_minutes: g.duration_minutes ?? '',
    weekday: g.weekday ?? '', tithi: g.tithi ?? '', nakshatra: g.nakshatra ?? '',
    tamil_month: g.tamil_month ?? '', tamil_day: g.tamil_day ?? '', on_date: g.on_date || '',
    materials: (g.materials || []).join('\n'),
    steps: g.steps?.length ? g.steps : [{ title: '', detail: '' }],
    bhajans: g.bhajans || [],
    translations: Object.fromEntries(
        Object.entries(g.translations || {}).map(([l, t]) => [l, { ...t, materials: (t.materials || []).join('\n') }]),
    ),
})

const lines = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean)

const whenLabel = (g) => {
    const parts = []
    if (g.weekday !== null && g.weekday !== undefined) parts.push(WEEKDAYS[g.weekday])
    if (g.tithi) parts.push(tithiName(g.tithi))
    if (g.nakshatra !== null && g.nakshatra !== undefined) parts.push(`${NAKSHATRAS[g.nakshatra]} nakshatra`)
    if (g.tamil_month !== null && g.tamil_month !== undefined) parts.push(`${TAMIL_MONTHS[g.tamil_month]}${g.tamil_day ? ` ${g.tamil_day}` : ''}`)
    if (g.on_date) parts.push(g.on_date)
    return parts.join(' + ') || 'Every day'
}

function PoojaGuides() {
    const [guides, setGuides] = useState([])
    const [loading, setLoading] = useState(true)
    const [prompt, setPrompt] = useState('')
    const [generating, setGenerating] = useState(false)
    const [generateError, setGenerateError] = useState('')
    const [form, setForm] = useState(null)
    const [formError, setFormError] = useState('')
    const [saving, setSaving] = useState(false)
    const [deleteTarget, setDeleteTarget] = useState(null)
    const [bhajans, setBhajans] = useState([])
    const [bhajanFilter, setBhajanFilter] = useState('')
    const [autoBusy, setAutoBusy] = useState(false)
    const [autoNote, setAutoNote] = useState('')

    const load = useCallback(async () => {
        setLoading(true)
        try {
            const data = await (await apiFetch('/admin/pooja-guides')).json()
            if (data.success) setGuides(data.guides)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        load()
        apiFetch('/admin/pooja-guides/bhajans')
            .then((r) => r.json())
            .then((d) => d.success && setBhajans(d.bhajans))
            .catch(() => {})
    }, [load])

    // The server also does this by itself every few hours; this is to do it now.
    const runAuto = async () => {
        setAutoBusy(true)
        setAutoNote('')
        try {
            const data = await (await apiFetch('/admin/pooja-guides/auto-run', { method: 'POST' })).json()
            setAutoNote(
                data.success
                    ? `${data.created} guide(s) written. ${data.missing} standard guide(s) still to write${data.message ? ` (${data.message})` : ''}.`
                    : data.message || 'Could not write the guides.',
            )
            load()
        } catch {
            setAutoNote('No answer from the server. It may still be writing; check the list in a minute.')
        } finally {
            setAutoBusy(false)
        }
    }

    const generate = async () => {
        if (!prompt.trim()) return setGenerateError('Describe the pooja first.')
        setGenerating(true)
        setGenerateError('')
        try {
            const data = await (
                await apiFetch('/admin/pooja-guides/generate', { method: 'POST', body: JSON.stringify({ prompt: prompt.trim() }) })
            ).json()
            if (!data.success) return setGenerateError(data.message || 'Failed to generate the guide.')
            setFormError('')
            setForm(toForm(data.guide))
        } catch {
            setGenerateError('No answer from the server. A long request may have timed out; try again.')
        } finally {
            setGenerating(false)
        }
    }

    const openForm = async (row) => {
        setFormError('')
        setBhajanFilter('')
        setForm(toForm(row || EMPTY))
    }

    const set = (patch) => setForm((f) => ({ ...f, ...patch }))
    const setStep = (i, patch) => set({ steps: form.steps.map((s, j) => (j === i ? { ...s, ...patch } : s)) })
    const setTranslation = (l, patch) => set({ translations: { ...form.translations, [l]: { ...(form.translations[l] || {}), ...patch } } })
    const setTranslatedStep = (l, i, patch) => {
        const steps = [...(form.translations[l]?.steps || form.steps.map(() => ({ title: '', detail: '' })))]
        while (steps.length < form.steps.length) steps.push({ title: '', detail: '' })
        steps[i] = { ...steps[i], ...patch }
        setTranslation(l, { steps })
    }

    const save = async () => {
        setSaving(true)
        setFormError('')
        const body = {
            ...form,
            materials: lines(form.materials),
            translations: Object.fromEntries(
                Object.entries(form.translations).map(([l, t]) => [l, { ...t, materials: (t.materials || '').split('\n').map((m) => m.trim()) }]),
            ),
        }
        try {
            const data = await (
                await apiFetch(form.id ? `/admin/pooja-guides/${form.id}` : '/admin/pooja-guides', {
                    method: form.id ? 'PUT' : 'POST',
                    body: JSON.stringify(body),
                })
            ).json()
            if (!data.success) return setFormError(data.message || 'Failed to save the guide.')
            setForm(null)
            load()
        } catch {
            setFormError('No answer from the server. Try again.')
        } finally {
            setSaving(false)
        }
    }

    const remove = async () => {
        await apiFetch(`/admin/pooja-guides/${deleteTarget.id}`, { method: 'DELETE' })
        setDeleteTarget(null)
        load()
    }

    const visibleBhajans = useMemo(() => {
        const q = bhajanFilter.trim().toLowerCase()
        return bhajans.filter((b) => !q || b.title.toLowerCase().includes(q)).slice(0, 60)
    }, [bhajans, bhajanFilter])
    const titleOfBhajan = (id) => bhajans.find((b) => b.id === id)?.title || `#${id}`

    const columns = [
        { key: 'title', label: 'Title' },
        { key: 'deity', label: 'Deity', render: (r) => r.deity || '—' },
        { key: 'when', label: 'Shown on', render: whenLabel },
        {
            key: 'status',
            label: 'Status',
            align: 'center',
            render: (r) => <Badge variant={r.status === 'active' ? 'success' : 'default'}>{r.status === 'active' ? 'Active' : 'Draft'}</Badge>,
        },
        {
            key: 'actions',
            label: 'Actions',
            align: 'center',
            render: (r) => (
                <>
                    <Button size="sm" variant="ghost" onClick={() => openForm(r)}>Edit</Button>{' '}
                    <Button size="sm" variant="danger" onClick={() => setDeleteTarget(r)}>Delete</Button>
                </>
            ),
        },
    ]

    return (
        <div>
            <Card title="Generate with AI" subtitle="Describe a pooja or bhajan session. DeepSeek searches the web, writes the steps and the days it is done, and translates it. You review it before saving.">
                <FormField label="Pooja" id="guide-prompt" hint="e.g. Friday Lakshmi pooja at home, or Ekadashi vratham and bhajans">
                    <Textarea id="guide-prompt" rows={2} value={prompt} maxLength={500} disabled={generating} onChange={(e) => setPrompt(e.target.value)} />
                </FormField>
                <div className="demo__gap" />
                <Button onClick={generate} loading={generating}>Generate guide</Button>
                {generating && <p className="demo__subtitle">Searching online. This can take a minute or two...</p>}
                {generateError && <p className="demo__subtitle" role="alert" style={{ color: '#ef4444' }}>{generateError}</p>}
            </Card>

            <div className="demo__gap" />

            <Card
                title="Pooja guides"
                subtitle="Shown in the app's Panchangam on the days they match. The server writes the standard weekly, monthly and festival guides by itself; only Active guides are shown."
                actions={
                    <>
                        <Button variant="ghost" onClick={runAuto} loading={autoBusy}>Write standard guides now</Button>{' '}
                        <Button onClick={() => openForm(null)}>Add Guide</Button>
                    </>
                }
            >
                {autoNote && <p className="demo__subtitle" role="status">{autoNote}</p>}
                <Table columns={columns} data={guides} loading={loading} emptyMessage="No guides yet. Generate one above." />
            </Card>

            <Modal
                open={Boolean(form)}
                onClose={() => setForm(null)}
                size="lg"
                title={form?.id ? 'Edit guide' : 'Pooja guide'}
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setForm(null)}>Cancel</Button>
                        <Button onClick={save} loading={saving}>Save</Button>
                    </>
                }
            >
                {form && (
                    <>
                        <FormField label="Title" required id="g-title">
                            <Input id="g-title" value={form.title} maxLength={160} onChange={(e) => set({ title: e.target.value })} />
                        </FormField>
                        <FormField label="Deity" id="g-deity">
                            <Input id="g-deity" value={form.deity} maxLength={120} onChange={(e) => set({ deity: e.target.value })} />
                        </FormField>
                        <FormField label="Summary" id="g-summary">
                            <Textarea id="g-summary" rows={3} value={form.summary} maxLength={2000} onChange={(e) => set({ summary: e.target.value })} />
                        </FormField>
                        <FormField label="Duration (minutes)" id="g-duration">
                            <Input id="g-duration" type="number" min="1" max="999" value={form.duration_minutes} onChange={(e) => set({ duration_minutes: e.target.value })} />
                        </FormField>

                        <h4>Shown on (every field you set must match the day; leave all as Any to show every day)</h4>
                        <FormField label="Weekday" id="g-weekday">
                            <Select id="g-weekday" options={options(WEEKDAYS)} value={String(form.weekday)} onChange={(e) => set({ weekday: e.target.value })} />
                        </FormField>
                        <FormField label="Tithi (at sunrise)" id="g-tithi">
                            <Select id="g-tithi" options={TITHI_OPTIONS} value={String(form.tithi)} onChange={(e) => set({ tithi: e.target.value })} />
                        </FormField>
                        <FormField label="Nakshatra" id="g-nakshatra">
                            <Select id="g-nakshatra" options={options(NAKSHATRAS)} value={String(form.nakshatra)} onChange={(e) => set({ nakshatra: e.target.value })} />
                        </FormField>
                        <FormField label="Tamil month" id="g-month">
                            <Select id="g-month" options={options(TAMIL_MONTHS)} value={String(form.tamil_month)} onChange={(e) => set({ tamil_month: e.target.value })} />
                        </FormField>
                        <FormField label="Tamil day of the month" id="g-day" hint="Needs a Tamil month. e.g. 1 for Thai 1 (Pongal).">
                            <Input id="g-day" type="number" min="1" max="32" value={form.tamil_day} onChange={(e) => set({ tamil_day: e.target.value })} />
                        </FormField>
                        <FormField label="Or one date" id="g-date">
                            <Input id="g-date" type="date" value={form.on_date} onChange={(e) => set({ on_date: e.target.value })} />
                        </FormField>

                        <FormField label="What you need (one per line)" id="g-materials">
                            <Textarea id="g-materials" rows={5} value={form.materials} onChange={(e) => set({ materials: e.target.value })} />
                        </FormField>

                        <h4>Steps</h4>
                        {form.steps.map((step, i) => (
                            <div key={i} style={{ border: '1px solid var(--border, #ddd)', borderRadius: 8, padding: 10, marginBottom: 10 }}>
                                <FormField label={`Step ${i + 1} title`} id={`g-st-${i}`}>
                                    <Input id={`g-st-${i}`} value={step.title} maxLength={160} onChange={(e) => setStep(i, { title: e.target.value })} />
                                </FormField>
                                <FormField label="Details" id={`g-sd-${i}`}>
                                    <Textarea id={`g-sd-${i}`} rows={3} value={step.detail} maxLength={2000} onChange={(e) => setStep(i, { detail: e.target.value })} />
                                </FormField>
                                <Button size="sm" variant="ghost" disabled={i === 0} onClick={() => {
                                    const steps = [...form.steps];
                                    [steps[i - 1], steps[i]] = [steps[i], steps[i - 1]]
                                    set({ steps })
                                }}>Move up</Button>{' '}
                                <Button size="sm" variant="danger" disabled={form.steps.length === 1} onClick={() => set({ steps: form.steps.filter((_, j) => j !== i) })}>Remove</Button>
                            </div>
                        ))}
                        <Button size="sm" variant="ghost" onClick={() => set({ steps: [...form.steps, { title: '', detail: '' }] })}>Add step</Button>

                        <h4>Bhajans to sing</h4>
                        {form.bhajans.length > 0 && (
                            <p>
                                {form.bhajans.map((id) => (
                                    <Badge key={id}>
                                        {titleOfBhajan(id)}{' '}
                                        <a href="#remove" onClick={(e) => { e.preventDefault(); set({ bhajans: form.bhajans.filter((b) => b !== id) }) }} aria-label={`Remove ${titleOfBhajan(id)}`}>&times;</a>
                                    </Badge>
                                ))}
                            </p>
                        )}
                        <FormField label="Find a bhajan" id="g-bhajan-find" hint="Published bhajans from the Sacred Library.">
                            <Input id="g-bhajan-find" value={bhajanFilter} onChange={(e) => setBhajanFilter(e.target.value)} placeholder="Type to search" />
                        </FormField>
                        <div style={{ maxHeight: 180, overflowY: 'auto', border: '1px solid var(--border, #ddd)', borderRadius: 8, padding: 6 }}>
                            {visibleBhajans.map((b) => (
                                <label key={b.id} style={{ display: 'block', padding: '2px 4px' }}>
                                    <input
                                        type="checkbox"
                                        checked={form.bhajans.includes(b.id)}
                                        onChange={(e) => set({ bhajans: e.target.checked ? [...form.bhajans, b.id] : form.bhajans.filter((x) => x !== b.id) })}
                                    />{' '}
                                    {b.title}
                                </label>
                            ))}
                            {visibleBhajans.length === 0 && <span className="demo__subtitle">No bhajans found.</span>}
                        </div>

                        <h4>Other languages</h4>
                        {LANGUAGES.map((l) => {
                            const t = form.translations[l.value] || {}
                            return (
                                <details key={l.value} style={{ marginBottom: 8 }}>
                                    <summary>{l.label}{t.title ? ' ✓' : ''}</summary>
                                    <FormField label="Title" id={`t-${l.value}-title`}>
                                        <Input id={`t-${l.value}-title`} value={t.title || ''} onChange={(e) => setTranslation(l.value, { title: e.target.value })} />
                                    </FormField>
                                    <FormField label="Summary" id={`t-${l.value}-summary`}>
                                        <Textarea id={`t-${l.value}-summary`} rows={3} value={t.summary || ''} onChange={(e) => setTranslation(l.value, { summary: e.target.value })} />
                                    </FormField>
                                    <FormField label="What you need (one per line, same order as English)" id={`t-${l.value}-mat`}>
                                        <Textarea id={`t-${l.value}-mat`} rows={4} value={t.materials || ''} onChange={(e) => setTranslation(l.value, { materials: e.target.value })} />
                                    </FormField>
                                    {form.steps.map((_, i) => (
                                        <div key={i}>
                                            <FormField label={`Step ${i + 1} title`} id={`t-${l.value}-st-${i}`}>
                                                <Input id={`t-${l.value}-st-${i}`} value={t.steps?.[i]?.title || ''} onChange={(e) => setTranslatedStep(l.value, i, { title: e.target.value })} />
                                            </FormField>
                                            <FormField label="Details" id={`t-${l.value}-sd-${i}`}>
                                                <Textarea id={`t-${l.value}-sd-${i}`} rows={2} value={t.steps?.[i]?.detail || ''} onChange={(e) => setTranslatedStep(l.value, i, { detail: e.target.value })} />
                                            </FormField>
                                        </div>
                                    ))}
                                </details>
                            )
                        })}

                        <FormField label="Status" id="g-status" hint="Only Active guides show in the app.">
                            <Select id="g-status" options={[{ value: 'draft', label: 'Draft' }, { value: 'active', label: 'Active' }]} value={form.status} onChange={(e) => set({ status: e.target.value })} />
                        </FormField>
                        {formError && <p className="demo__subtitle" role="alert" style={{ color: '#ef4444' }}>{formError}</p>}
                    </>
                )}
            </Modal>

            <Modal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                title="Delete guide"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Cancel</Button>
                        <Button variant="danger" onClick={remove}>Delete</Button>
                    </>
                }
            >
                <p>Delete &ldquo;{deleteTarget?.title}&rdquo;?</p>
            </Modal>
        </div>
    )
}

export default PoojaGuides
