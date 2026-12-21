import { useEffect, useState } from 'react'
import { Button, Card, FormField, Input, PasswordInput } from '../../components/ui/index.js'
import { apiFetch } from '../../api.js'

// Each environment has its own app URL, deep link scheme and login session
// length; the "Active environment" switch decides which one the server uses.
const ENVIRONMENTS = [
    { key: 'development', label: 'Development (local)', prefix: 'dev', urlPlaceholder: 'http://localhost:5173/japam108' },
    { key: 'production', label: 'Production', prefix: 'prod', urlPlaceholder: 'https://example.com/japam108' },
]
const PROFILE_FIELDS = ['app_url', 'deep_link_scheme', 'jwt_expires_in']
const EMPTY_ENVIRONMENTS = Object.fromEntries(
    ENVIRONMENTS.map(({ key }) => [key, Object.fromEntries(PROFILE_FIELDS.map((f) => [f, '']))]),
)

function Settings({ section = 'general' }) {
    const [appName, setAppName] = useState('')
    const [freeTrialDays, setFreeTrialDays] = useState('90')
    const [playstoreLink, setPlaystoreLink] = useState('')
    const [appStoreLink, setAppStoreLink] = useState('')
    const [appEnv, setAppEnv] = useState('development')
    const [environments, setEnvironments] = useState(EMPTY_ENVIRONMENTS)
    const [deepseekKey, setDeepseekKey] = useState('')
    const [smtpHost, setSmtpHost] = useState('')
    const [smtpPort, setSmtpPort] = useState('')
    const [smtpUser, setSmtpUser] = useState('')
    const [smtpPass, setSmtpPass] = useState('')
    const [smtpFrom, setSmtpFrom] = useState('')
    const [razorpayLiveKey, setRazorpayLiveKey] = useState('')
    const [razorpayLiveSecret, setRazorpayLiveSecret] = useState('')
    const [razorpayTestKey, setRazorpayTestKey] = useState('')
    const [razorpayTestSecret, setRazorpayTestSecret] = useState('')
    const [razorpayMode, setRazorpayMode] = useState('test')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    const updateEnvironment = (env, field, value) => {
        setEnvironments((prev) => ({ ...prev, [env]: { ...prev[env], [field]: value } }))
    }

    const applySettings = (settings) => {
        setAppName(settings.app_name || '')
        setFreeTrialDays(String(settings.free_trial_days ?? 90))
        setPlaystoreLink(settings.playstore_link || '')
        setAppStoreLink(settings.app_store_link || '')
        setAppEnv(settings.app_env === 'production' ? 'production' : 'development')
        setEnvironments(
            Object.fromEntries(
                ENVIRONMENTS.map(({ key }) => [
                    key,
                    Object.fromEntries(
                        PROFILE_FIELDS.map((f) => [f, settings.environments?.[key]?.[f] || '']),
                    ),
                ]),
            ),
        )
        setDeepseekKey(settings.deepseek_api_key || '')
        setSmtpHost(settings.smtp?.host || '')
        setSmtpPort(settings.smtp?.port || '')
        setSmtpUser(settings.smtp?.user || '')
        setSmtpPass(settings.smtp?.pass || '')
        setSmtpFrom(settings.smtp?.from || '')
        setRazorpayLiveKey(settings.razorpay?.live?.key || '')
        setRazorpayLiveSecret(settings.razorpay?.live?.secret || '')
        setRazorpayTestKey(settings.razorpay?.test?.key || '')
        setRazorpayTestSecret(settings.razorpay?.test?.secret || '')
        setRazorpayMode(settings.razorpay?.mode || 'test')
    }

    const reload = () => {
        setLoading(true)
        setError('')
        setMessage('')
        apiFetch('/admin/settings')
            .then((response) => response.json())
            .then((data) => {
                if (data.success) {
                    applySettings(data.settings)
                } else {
                    setError(data.message || 'Failed to load settings.')
                }
            })
            .catch(() => setError('Could not load settings.'))
            .finally(() => setLoading(false))
    }

    useEffect(() => {
        let mounted = true

        apiFetch('/admin/settings')
            .then((response) => response.json())
            .then((data) => {
                if (mounted && data.success) {
                    applySettings(data.settings)
                } else if (mounted && !data.success) {
                    setError(data.message || 'Failed to load settings.')
                }
            })
            .catch(() => {
                if (mounted) setError('Could not load settings.')
            })
            .finally(() => {
                if (mounted) setLoading(false)
            })

        return () => {
            mounted = false
        }
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!appName.trim()) {
            setError('App name is required.')
            return
        }

        if (!/^\d+$/.test(freeTrialDays.trim()) || Number(freeTrialDays) > 3650) {
            setError('Free days must be a whole number from 0 to 3650.')
            return
        }

        setError('')
        setMessage('')
        setSaving(true)
        try {
            const response = await apiFetch('/admin/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    app_name: appName.trim(),
                    free_trial_days: freeTrialDays.trim(),
                    playstore_link: playstoreLink.trim(),
                    app_store_link: appStoreLink.trim(),
                    app_env: appEnv,
                    ...Object.fromEntries(
                        ENVIRONMENTS.flatMap(({ key, prefix }) =>
                            PROFILE_FIELDS.map((f) => [`${prefix}_${f}`, environments[key][f].trim()]),
                        ),
                    ),
                    deepseek_api_key: deepseekKey.trim(),
                    smtp_host: smtpHost.trim(),
                    smtp_port: String(smtpPort).trim(),
                    smtp_user: smtpUser.trim(),
                    smtp_pass: smtpPass.trim(),
                    smtp_from: smtpFrom.trim(),
                    razorpay_live_key: razorpayLiveKey.trim(),
                    razorpay_live_secret: razorpayLiveSecret.trim(),
                    razorpay_test_key: razorpayTestKey.trim(),
                    razorpay_test_secret: razorpayTestSecret.trim(),
                    razorpay_mode: razorpayMode,
                }),
            })
            const data = await response.json()
            if (!data.success) {
                setError(data.message || 'Failed to save settings.')
                return
            }
            setMessage('Settings saved.')
        } catch {
            setError('Could not reach the backend. Make sure it is running.')
        } finally {
            setSaving(false)
        }
    }

    const title = section === 'payment' ? 'Payment Settings' : 'General Settings'
    const subtitle =
        section === 'payment'
            ? 'Razorpay live and test credentials'
            : 'App name, store links, app configuration and email (SMTP)'

    return (
        <Card icon="fa-screwdriver-wrench"
            title={title}
            subtitle={subtitle}
            actions={
                <Button size="sm" variant="secondary" onClick={reload}>
                    Reload
                </Button>
            }
        >
            {loading ? (
                <p className="demo__subtitle">Loading settings...</p>
            ) : (
                <form onSubmit={handleSubmit} noValidate>
                    {section === 'general' && (
                        <>
                            <FormField label="App name" required id="settings-app-name">
                                <Input
                                    id="settings-app-name"
                                    value={appName}
                                    onChange={(e) => setAppName(e.target.value)}
                                    placeholder="e.g. Japam108"
                                />
                            </FormField>

                            <div className="demo__gap" />
                            <FormField label="Free days without login" required id="settings-trial-days">
                                <Input
                                    id="settings-trial-days"
                                    type="number"
                                    min="0"
                                    max="3650"
                                    value={freeTrialDays}
                                    onChange={(e) => setFreeTrialDays(e.target.value)}
                                />
                            </FormField>
                            <p className="demo__subtitle">
                                Counted from when the app is first installed. After this the app asks
                                the user to log in. 0 asks for login straight away.
                            </p>

                            <div className="demo__gap" />
                            <FormField label="Google Play link" id="settings-playstore">
                                <Input
                                    id="settings-playstore"
                                    value={playstoreLink}
                                    onChange={(e) => setPlaystoreLink(e.target.value)}
                                    placeholder="https://play.google.com/store/apps/details?id=..."
                                />
                            </FormField>

                            <div className="demo__gap" />
                            <FormField label="App Store link" id="settings-appstore">
                                <Input
                                    id="settings-appstore"
                                    value={appStoreLink}
                                    onChange={(e) => setAppStoreLink(e.target.value)}
                                    placeholder="https://apps.apple.com/app/id..."
                                />
                            </FormField>

                            <div className="demo__gap" />
                            <h3 className="demo__settings-heading">Environment</h3>
                            <FormField label="Active environment" id="settings-app-env">
                                <div className="demo__payment-mode" role="radiogroup">
                                    {ENVIRONMENTS.map(({ key, label }) => (
                                        <label
                                            key={key}
                                            className={`demo__mode-option${appEnv === key ? ' demo__mode-option--active' : ''}`}
                                        >
                                            <input
                                                type="radio"
                                                name="app-env"
                                                value={key}
                                                checked={appEnv === key}
                                                onChange={() => setAppEnv(key)}
                                            />
                                            {label}
                                        </label>
                                    ))}
                                </div>
                            </FormField>

                            {ENVIRONMENTS.map(({ key, label, urlPlaceholder }) => (
                                <div key={key}>
                                    <div className="demo__gap" />
                                    <h3 className="demo__settings-heading">
                                        {label} Configuration{appEnv === key ? ' (active)' : ''}
                                    </h3>
                                    <FormField
                                        label="App URL (used in password reset emails)"
                                        id={`settings-${key}-app-url`}
                                    >
                                        <Input
                                            id={`settings-${key}-app-url`}
                                            value={environments[key].app_url}
                                            onChange={(e) => updateEnvironment(key, 'app_url', e.target.value)}
                                            placeholder={urlPlaceholder}
                                        />
                                    </FormField>

                                    <div className="demo__gap" />
                                    <div className="demo__row">
                                        <FormField label="Deep link scheme" id={`settings-${key}-deep-link`}>
                                            <Input
                                                id={`settings-${key}-deep-link`}
                                                value={environments[key].deep_link_scheme}
                                                onChange={(e) =>
                                                    updateEnvironment(key, 'deep_link_scheme', e.target.value)
                                                }
                                                placeholder="e.g. japam108"
                                            />
                                        </FormField>
                                        <FormField label="Login session length" id={`settings-${key}-jwt-expires`}>
                                            <Input
                                                id={`settings-${key}-jwt-expires`}
                                                value={environments[key].jwt_expires_in}
                                                onChange={(e) =>
                                                    updateEnvironment(key, 'jwt_expires_in', e.target.value)
                                                }
                                                placeholder="e.g. 7d"
                                            />
                                        </FormField>
                                    </div>
                                </div>
                            ))}

                            <div className="demo__gap" />
                            <h3 className="demo__settings-heading">AI content (DeepSeek)</h3>
                            <FormField
                                label="DeepSeek API key"
                                id="settings-deepseek-key"
                                hint="Used by Generate content on the Add Content page."
                            >
                                <PasswordInput
                                    id="settings-deepseek-key"
                                    value={deepseekKey}
                                    onChange={(e) => setDeepseekKey(e.target.value)}
                                    placeholder="sk-..."
                                    autoComplete="new-password"
                                />
                            </FormField>

                            <div className="demo__gap" />
                            <h3 className="demo__settings-heading">Email (SMTP)</h3>
                            <div className="demo__row">
                                <FormField label="SMTP host" id="settings-smtp-host">
                                    <Input
                                        id="settings-smtp-host"
                                        value={smtpHost}
                                        onChange={(e) => setSmtpHost(e.target.value)}
                                        placeholder="smtp.example.com"
                                    />
                                </FormField>
                                <FormField label="SMTP port" id="settings-smtp-port">
                                    <Input
                                        id="settings-smtp-port"
                                        value={smtpPort}
                                        onChange={(e) => setSmtpPort(e.target.value)}
                                        placeholder="587"
                                        inputMode="numeric"
                                    />
                                </FormField>
                            </div>

                            <div className="demo__gap" />
                            <div className="demo__row">
                                <FormField label="SMTP username" id="settings-smtp-user">
                                    <Input
                                        id="settings-smtp-user"
                                        value={smtpUser}
                                        onChange={(e) => setSmtpUser(e.target.value)}
                                        placeholder="user@example.com"
                                        autoComplete="off"
                                    />
                                </FormField>
                                <FormField label="SMTP password" id="settings-smtp-pass">
                                    <PasswordInput
                                        id="settings-smtp-pass"
                                        value={smtpPass}
                                        onChange={(e) => setSmtpPass(e.target.value)}
                                        placeholder="SMTP password"
                                        autoComplete="new-password"
                                    />
                                </FormField>
                            </div>

                            <div className="demo__gap" />
                            <FormField label="From address" id="settings-smtp-from">
                                <Input
                                    id="settings-smtp-from"
                                    value={smtpFrom}
                                    onChange={(e) => setSmtpFrom(e.target.value)}
                                    placeholder='"Japam108" <no-reply@example.com>'
                                />
                            </FormField>
                        </>
                    )}

                    {section === 'payment' && (
                        <>
                            <FormField label="Payment mode" id="settings-razorpay-mode">
                                <div className="demo__payment-mode" role="radiogroup">
                                    <label
                                        className={`demo__mode-option${razorpayMode === 'live' ? ' demo__mode-option--active' : ''}`}
                                    >
                                        <input
                                            type="radio"
                                            name="razorpay-mode"
                                            value="live"
                                            checked={razorpayMode === 'live'}
                                            onChange={() => setRazorpayMode('live')}
                                        />
                                        Live
                                    </label>
                                    <label
                                        className={`demo__mode-option${razorpayMode === 'test' ? ' demo__mode-option--active' : ''}`}
                                    >
                                        <input
                                            type="radio"
                                            name="razorpay-mode"
                                            value="test"
                                            checked={razorpayMode === 'test'}
                                            onChange={() => setRazorpayMode('test')}
                                        />
                                        Test
                                    </label>
                                </div>
                            </FormField>

                            <div className="demo__gap" />
                            {razorpayMode === 'live' ? (
                                <>
                                    <h3 className="demo__settings-heading">Razorpay Live Credentials</h3>
                                    <div className="demo__row">
                                        <FormField label="Live Key ID" id="settings-razorpay-live-key">
                                            <Input
                                                id="settings-razorpay-live-key"
                                                value={razorpayLiveKey}
                                                onChange={(e) => setRazorpayLiveKey(e.target.value)}
                                                placeholder="rzp_live_..."
                                            />
                                        </FormField>
                                        <FormField label="Live Key Secret" id="settings-razorpay-live-secret">
                                            <PasswordInput
                                                id="settings-razorpay-live-secret"
                                                value={razorpayLiveSecret}
                                                onChange={(e) => setRazorpayLiveSecret(e.target.value)}
                                                placeholder="Live key secret"
                                            />
                                        </FormField>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <h3 className="demo__settings-heading">Razorpay Test Credentials</h3>
                                    <div className="demo__row">
                                        <FormField label="Test Key ID" id="settings-razorpay-test-key">
                                            <Input
                                                id="settings-razorpay-test-key"
                                                value={razorpayTestKey}
                                                onChange={(e) => setRazorpayTestKey(e.target.value)}
                                                placeholder="rzp_test_..."
                                            />
                                        </FormField>
                                        <FormField label="Test Key Secret" id="settings-razorpay-test-secret">
                                            <PasswordInput
                                                id="settings-razorpay-test-secret"
                                                value={razorpayTestSecret}
                                                onChange={(e) => setRazorpayTestSecret(e.target.value)}
                                                placeholder="Test key secret"
                                            />
                                        </FormField>
                                    </div>
                                </>
                            )}

                            <div className="demo__gap" />
                            <p className="demo__subtitle">
                                The selected mode ({razorpayMode === 'live' ? 'Live' : 'Test'}) is saved and used for
                                payments.
                            </p>
                        </>
                    )}

                    {error && (
                        <p className="demo__subtitle" role="alert">
                            {error}
                        </p>
                    )}
                    {message && <p className="demo__subtitle">{message}</p>}

                    <div className="demo__gap" />
                    <Button type="submit" loading={saving}>
                        Save settings
                    </Button>
                </form>
            )}
        </Card>
    )
}

export default Settings