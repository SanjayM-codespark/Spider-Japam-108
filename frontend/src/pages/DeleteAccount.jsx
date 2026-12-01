import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, FormField, Input, PasswordInput } from '../components/ui/index.js'
import { usePageTitle } from '../usePageTitle.js'
import { API_URL } from '../api.js'

const DELETE_CONFIRMATION = 'DELETE'

async function readJson(response) {
    try {
        return await response.json()
    } catch {
        return {}
    }
}

function DeleteAccount() {
    usePageTitle('Delete Account')

    const tokenRef = useRef(null)
    const [stage, setStage] = useState('login')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmation, setConfirmation] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleLogin(event) {
        event.preventDefault()
        setError('')

        if (!email.trim() || !password) {
            setError('Enter your email and password.')
            return
        }

        setLoading(true)
        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
            })
            const data = await readJson(response)

            if (!response.ok || !data.success || !data.token) {
                setError(data.message || 'Could not sign in. Check your email and password.')
                return
            }

            tokenRef.current = data.token
            setPassword('')
            setStage('confirm')
        } catch {
            setError("We're having trouble connecting to the server. Please try again later.")
        } finally {
            setLoading(false)
        }
    }

    async function handleDelete(event) {
        event.preventDefault()
        setError('')

        if (confirmation !== DELETE_CONFIRMATION) {
            setError(`Type ${DELETE_CONFIRMATION} to confirm.`)
            return
        }

        setLoading(true)
        try {
            const response = await fetch(`${API_URL}/auth/account`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${tokenRef.current || ''}` },
            })
            const data = await readJson(response)

            if (!response.ok || !data.success) {
                if (response.status === 401) {
                    tokenRef.current = null
                    setError('Your session expired. Please sign in again.')
                    setStage('login')
                    return
                }
                setError(data.message || 'Could not delete your account. Please try again later.')
                return
            }

            tokenRef.current = null
            setConfirmation('')
            setEmail('')
            setStage('done')
        } catch {
            setError("We're having trouble connecting to the server. Please try again later.")
        } finally {
            setLoading(false)
        }
    }

    function handleCancel() {
        tokenRef.current = null
        setConfirmation('')
        setError('')
        setStage('login')
    }

    if (stage === 'done') {
        return (
            <div className="reset-password-container">
                <div className="ui-card reset-password-card">
                    <div className="ui-card__body">
                        <div className="reset-password-success">
                            <div className="reset-password-icon">
                                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                    <polyline points="22 4 12 14.01 9 11.01" />
                                </svg>
                            </div>
                            <h1 className="ui-card__title" style={{ marginTop: '16px', marginBottom: '8px' }}>
                                Account Deleted
                            </h1>
                            <p className="ui-card__subtitle">
                                Your account has been deleted and you can no longer sign in to the app.
                            </p>
                            <div className="demo__gap" />
                            <Link to="/" className="ui-btn ui-btn--primary ui-btn--lg">
                                Back to Home
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="reset-password-container">
            <div className="ui-card reset-password-card">
                <div className="ui-card__body">
                    <div className="reset-password-header">
                        <h1 className="ui-card__title">Delete Account</h1>
                        <p className="ui-card__subtitle">
                            {stage === 'login'
                                ? 'Sign in with your Japam108 app account to continue.'
                                : 'Confirm that you want to permanently delete this account.'}
                        </p>
                    </div>

                    {error && (
                        <div className="reset-password-error" role="alert">
                            {error}
                        </div>
                    )}

                    {stage === 'login' ? (
                        <form onSubmit={handleLogin} className="ui-form">
                            <div className="delete-account-warning">
                                Deleting your account signs you out of the app everywhere and removes your access to saved jaaps.
                            </div>
                            <div className="demo__gap" />
                            <FormField label="Email" required id="delete-account-email">
                                <Input
                                    id="delete-account-email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    disabled={loading}
                                />
                            </FormField>
                            <div className="demo__gap" />
                            <FormField label="Password" required id="delete-account-password">
                                <PasswordInput
                                    id="delete-account-password"
                                    autoComplete="current-password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    disabled={loading}
                                />
                            </FormField>
                            <div className="demo__gap" />
                            <Button type="submit" variant="danger" size="lg" loading={loading} className="delete-account-submit">
                                Delete My Account
                            </Button>
                        </form>
                    ) : (
                        <form onSubmit={handleDelete} className="ui-form">
                            <div className="delete-account-warning">
                                Signed in as <strong>{email}</strong>. Type <strong>{DELETE_CONFIRMATION}</strong> below to confirm deletion.
                            </div>
                            <div className="demo__gap" />
                            <FormField label={`Type ${DELETE_CONFIRMATION} to confirm`} required id="delete-account-confirm" hint="This action cannot be undone.">
                                <Input
                                    id="delete-account-confirm"
                                    autoComplete="off"
                                    placeholder={DELETE_CONFIRMATION}
                                    value={confirmation}
                                    onChange={(event) => setConfirmation(event.target.value)}
                                    disabled={loading}
                                />
                            </FormField>
                            <div className="demo__gap" />
                            <div className="delete-account-actions">
                                <Button type="button" variant="ghost" size="lg" onClick={handleCancel} disabled={loading}>
                                    Cancel
                                </Button>
                                <Button type="submit" variant="danger" size="lg" loading={loading}>
                                    Permanently Delete
                                </Button>
                            </div>
                        </form>
                    )}

                    <div className="reset-password-footer">
                        <Link to="/" className="reset-password-link">
                            Back to home
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DeleteAccount
