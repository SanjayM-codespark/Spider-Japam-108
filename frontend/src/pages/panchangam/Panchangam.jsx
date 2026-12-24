import { useCallback, useEffect, useState } from 'react'
import { Button, Card, FormField, Input, Modal, Select, Table, Textarea } from '../../components/ui/index.js'
import { apiFetch } from '../../api.js'

const LANGUAGES = [
    { value: 'en', label: 'English' },
    { value: 'ta', label: 'தமிழ் (Tamil)' },
    { value: 'hi', label: 'हिन्दी (Hindi)' },
    { value: 'te', label: 'తెలుగు (Telugu)' },
    { value: 'ml', label: 'മലയാളം (Malayalam)' },
]
const OTHER_LANGUAGES = LANGUAGES.filter((l) => l.value !== 'en')

const pad = (n) => String(n).padStart(2, '0')
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const shift = (key, days) => {
    const [y, m, d] = key.split('-').map(Number)
    return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

const EMPTY_FORM = { id: null, date: '', name: '', notes: '', translations: {} }

function Panchangam() {
    const [date, setDate] = useState(() => toKey(new Date()))
    const [language, setLanguage] = useState('en')
    const [day, setDay] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [festivals, setFestivals] = useState([])
    const [form, setForm] = useState(null)
    const [formError, setFormError] = useState('')
    const [saving, setSaving] = useState(false)
    const [deleteTarget, setDeleteTarget] = useState(null)

    // Where the admin is, asked of the browser once. Until it answers (or if it
    // is refused) the time zone alone picks the city.
    const [position, setPosition] = useState(null)
    const [located, setLocated] = useState(false)
    useEffect(() => {
        if (!navigator.geolocation) {
            setLocated(true)
            return
        }
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                setPosition({ lat: coords.latitude, lon: coords.longitude })
                setLocated(true)
            },
            () => setLocated(true),
            { timeout: 10000, maximumAge: 3600000 },
        )
    }, [])

    const month = date.slice(0, 7)

    const loadDay = useCallback(async () => {
        setLoading(true)
        setError('')
        try {
            const params = new URLSearchParams({ date })
            if (position) {
                params.set('lat', position.lat.toFixed(4))
                params.set('lon', position.lon.toFixed(4))
            }
            const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
            if (zone) params.set('tz', zone)
            const response = await apiFetch(`/admin/panchangam?${params}`)
            const data = await response.json()
            if (!data.success) throw new Error(data.message || 'Failed to load the Panchangam.')
            setDay(data.panchangam)
        } catch (err) {
            setDay(null)
            setError(err.message || 'Failed to load the Panchangam.')
        } finally {
            setLoading(false)
        }
    }, [date, position])

    const loadFestivals = useCallback(async () => {
        try {
            const response = await apiFetch(`/admin/panchangam/festivals?month=${month}`)
            const data = await response.json()
            if (data.success) setFestivals(data.festivals)
        } catch {
            /* the list stays as it was */
        }
    }, [month])

    useEffect(() => {
        if (located) loadDay()
    }, [loadDay, located])
    useEffect(() => {
        loadFestivals()
    }, [loadFestivals])

    const name = (names) => (names ? names[language] || names.en : '')
    const ends = (moment) =>
        moment ? `until ${moment.time}${moment.nextDay ? ' (next day)' : ''}` : ''
    const span = (s) => (s?.start && s?.end ? `${s.start} – ${s.end}` : '–')

    const rows = day
        ? [
              ['Tithi', `${name(day.tithi.paksha)} · ${name(day.tithi.name)}`, ends(day.tithi.ends)],
              ['Nakshatra', name(day.nakshatra.name), ends(day.nakshatra.ends)],
              ['Yoga', name(day.yoga.name), ends(day.yoga.ends)],
              ['Karana', name(day.karana.name), ends(day.karana.ends)],
              ['Tamil date', `${name(day.tamil.month)} ${day.tamil.day}`, ''],
          ]
        : []
    const times = day
        ? [
              ['Sunrise', day.sunrise],
              ['Sunset', day.sunset],
              ['Moonrise', day.moonrise || '–'],
              ['Moonset', day.moonset || '–'],
              ['Rahu Kalam', span(day.rahuKalam)],
              ['Yamagandam', span(day.yamagandam)],
              ['Gulikai', span(day.gulikai)],
          ]
        : []

    const openForm = (festival) => {
        setFormError('')
        setForm(
            festival
                ? {
                      id: festival.id,
                      date: festival.date,
                      name: festival.name,
                      notes: festival.notes || '',
                      translations: festival.translations || {},
                  }
                : { ...EMPTY_FORM, date },
        )
    }

    const save = async () => {
        if (!form.name.trim()) return setFormError('Enter the festival name.')
        if (!form.date) return setFormError('Choose the date.')
        setSaving(true)
        setFormError('')
        try {
            const response = await apiFetch(
                form.id ? `/admin/panchangam/festivals/${form.id}` : '/admin/panchangam/festivals',
                {
                    method: form.id ? 'PUT' : 'POST',
                    body: JSON.stringify({
                        date: form.date,
                        name: form.name,
                        notes: form.notes,
                        translations: form.translations,
                    }),
                },
            )
            const data = await response.json()
            if (!data.success) return setFormError(data.message || 'Failed to save the festival.')
            setForm(null)
            loadFestivals()
            loadDay()
        } catch {
            setFormError('No answer from the server. Try again.')
        } finally {
            setSaving(false)
        }
    }

    const remove = async () => {
        await apiFetch(`/admin/panchangam/festivals/${deleteTarget.id}`, { method: 'DELETE' })
        setDeleteTarget(null)
        loadFestivals()
        loadDay()
    }

    const columns = [
        { key: 'date', label: 'Date' },
        { key: 'name', label: 'Festival' },
        {
            key: 'translations',
            label: 'Other languages',
            render: (row) =>
                OTHER_LANGUAGES.map((l) => row.translations?.[l.value]?.name)
                    .filter(Boolean)
                    .join(' · ') || '—',
        },
        { key: 'notes', label: 'Notes', render: (row) => row.notes || '—' },
        {
            key: 'actions',
            label: 'Actions',
            align: 'center',
            render: (row) => (
                <>
                    <Button size="sm" variant="ghost" onClick={() => openForm(row)}>
                        Edit
                    </Button>{' '}
                    <Button size="sm" variant="danger" onClick={() => setDeleteTarget(row)}>
                        Delete
                    </Button>
                </>
            ),
        },
    ]

    return (
        <div>
            <Card title="Daily Panchangam" subtitle="Worked out from the Sun and Moon, the same as in the app. Timings are for your own location.">
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <Button variant="ghost" onClick={() => setDate(shift(date, -1))}>
                        &lsaquo; Previous
                    </Button>
                    <FormField label="Date" id="panchangam-date">
                        <Input
                            id="panchangam-date"
                            type="date"
                            value={date}
                            onChange={(e) => e.target.value && setDate(e.target.value)}
                        />
                    </FormField>
                    <Button variant="ghost" onClick={() => setDate(shift(date, 1))}>
                        Next &rsaquo;
                    </Button>
                    <Button variant="ghost" onClick={() => setDate(toKey(new Date()))}>
                        Today
                    </Button>
                    <FormField label="Language" id="panchangam-language">
                        <Select
                            id="panchangam-language"
                            options={LANGUAGES}
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                        />
                    </FormField>
                </div>

                {error && (
                    <p className="demo__subtitle" role="alert" style={{ color: '#ef4444' }}>
                        {error}
                    </p>
                )}
                {loading && !day && <p className="demo__subtitle">Loading...</p>}

                {day && (
                    <div style={{ marginTop: 16, opacity: loading ? 0.5 : 1 }}>
                        <h3 style={{ margin: '0 0 4px' }}>
                            {name(day.weekday)}, {day.date}
                        </h3>
                        <p className="demo__subtitle" style={{ marginTop: 0 }}>
                            {day.place.name
                                ? `${day.place.near ? 'Near ' : ''}${day.place.name}, ${day.place.country}`
                                : 'Your location'}
                            {day.place.isDefault && ' (default: allow location in the browser for yours)'}
                            {day.polar && ' · The Sun does not rise or set here today.'}
                        </p>
                        {day.festivals.length > 0 && (
                            <p className="demo__subtitle">
                                <strong>Festivals: </strong>
                                {day.festivals
                                    .map((f) => (language === 'en' ? f.name : f.translations?.[language]?.name || f.name))
                                    .join(', ')}
                            </p>
                        )}
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                                gap: 20,
                            }}
                        >
                            <table className="ui-table">
                                <tbody>
                                    {rows.map(([label, value, note]) => (
                                        <tr key={label}>
                                            <td className="ui-table__td">
                                                <strong>{label}</strong>
                                            </td>
                                            <td className="ui-table__td">
                                                {value}
                                                {note && <div className="demo__subtitle">{note}</div>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <table className="ui-table">
                                <tbody>
                                    {times.map(([label, value]) => (
                                        <tr key={label}>
                                            <td className="ui-table__td">
                                                <strong>{label}</strong>
                                            </td>
                                            <td className="ui-table__td">{value}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </Card>

            <div className="demo__gap" />

            <Card
                title="Festivals and special days"
                subtitle={`Added by you, for ${month}. They show on that day in the app.`}
                actions={<Button onClick={() => openForm(null)}>Add Festival</Button>}
            >
                <Table
                    columns={columns}
                    data={festivals}
                    emptyMessage="No festivals added for this month."
                />
            </Card>

            <Modal
                open={Boolean(form)}
                onClose={() => setForm(null)}
                title={form?.id ? 'Edit festival' : 'Add festival'}
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setForm(null)}>
                            Cancel
                        </Button>
                        <Button onClick={save} loading={saving}>
                            Save
                        </Button>
                    </>
                }
            >
                {form && (
                    <>
                        <FormField label="Date" required id="festival-date">
                            <Input
                                id="festival-date"
                                type="date"
                                value={form.date}
                                onChange={(e) => setForm({ ...form, date: e.target.value })}
                            />
                        </FormField>
                        <FormField label="Name (English)" required id="festival-name">
                            <Input
                                id="festival-name"
                                value={form.name}
                                maxLength={160}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                            />
                        </FormField>
                        {OTHER_LANGUAGES.map((l) => (
                            <FormField key={l.value} label={`Name in ${l.label}`} id={`festival-${l.value}`}>
                                <Input
                                    id={`festival-${l.value}`}
                                    value={form.translations?.[l.value]?.name || ''}
                                    maxLength={160}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            translations: {
                                                ...form.translations,
                                                [l.value]: { name: e.target.value },
                                            },
                                        })
                                    }
                                />
                            </FormField>
                        ))}
                        <FormField label="Notes" id="festival-notes" hint="Shown under the name in the app.">
                            <Textarea
                                id="festival-notes"
                                rows={3}
                                value={form.notes}
                                maxLength={1000}
                                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                            />
                        </FormField>
                        {formError && (
                            <p className="demo__subtitle" role="alert" style={{ color: '#ef4444' }}>
                                {formError}
                            </p>
                        )}
                    </>
                )}
            </Modal>

            <Modal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                title="Delete festival"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button variant="danger" onClick={remove}>
                            Delete
                        </Button>
                    </>
                }
            >
                <p>Delete &ldquo;{deleteTarget?.name}&rdquo; on {deleteTarget?.date}?</p>
            </Modal>
        </div>
    )
}

export default Panchangam
