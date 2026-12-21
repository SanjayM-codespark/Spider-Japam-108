import { useEffect, useMemo, useRef, useState } from 'react'
import {
    Badge,
    Button,
    Card,
    FormField,
    Input,
    Modal,
    Pagination,
    Select,
    Table,
    Textarea,
} from '../../components/ui/index.js'
import usePagedList from '../../hooks/usePagedList.js'
import { apiFetch, assetUrl } from '../../api.js'

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
// Android does not show a notification image larger than this.
const MAX_IMAGE_BYTES = 1024 * 1024

const EMPTY_TARGETS = { categories: [], subcategories: [], contents: [] }

const toOptions = (none, rows) => [
    { value: '', label: none },
    ...rows.map((row) => ({ value: String(row.id), label: row.name })),
]

function PushNotifications() {
    const [title, setTitle] = useState('')
    const [message, setMessage] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [subcategoryId, setSubcategoryId] = useState('')
    const [contentId, setContentId] = useState('')
    const [image, setImage] = useState(null)
    const [imageError, setImageError] = useState('')
    const [targets, setTargets] = useState(EMPTY_TARGETS)
    const [error, setError] = useState('')
    const [done, setDone] = useState('')
    const [sending, setSending] = useState(false)
    const [confirming, setConfirming] = useState(false)
    const [deleteTarget, setDeleteTarget] = useState(null)
    const [configured, setConfigured] = useState(true)
    const fileInput = useRef(null)

    const list = usePagedList({
        path: '/admin/notifications',
        resultKey: 'notifications',
        failure: 'Failed to fetch notifications.',
    })

    useEffect(() => {
        apiFetch('/admin/notifications?page=1&limit=1')
            .then((response) => response.json())
            .then((data) => setConfigured(data.configured !== false))
            .catch(() => {})
    }, [])

    // The lists below a choice depend on it.
    useEffect(() => {
        let active = true
        const params = new URLSearchParams()
        if (categoryId) params.set('category_id', categoryId)
        if (subcategoryId) params.set('subcategory_id', subcategoryId)

        apiFetch(`/admin/notifications/targets?${params}`)
            .then((response) => response.json())
            .then((data) => {
                if (active && data.success) setTargets(data)
            })
            .catch(() => {
                if (active) setError('Could not load the categories.')
            })
        return () => {
            active = false
        }
    }, [categoryId, subcategoryId])

    const preview = useMemo(() => (image ? URL.createObjectURL(image) : ''), [image])
    useEffect(
        () => () => {
            if (preview) URL.revokeObjectURL(preview)
        },
        [preview],
    )

    const clearImage = () => {
        setImage(null)
        setImageError('')
        if (fileInput.current) fileInput.current.value = ''
    }

    const pickImage = (event) => {
        const file = event.target.files?.[0]
        if (!file) return
        if (!IMAGE_TYPES.includes(file.type)) {
            clearImage()
            setImageError('Only PNG, JPEG, WEBP or GIF images are allowed.')
        } else if (file.size > MAX_IMAGE_BYTES) {
            clearImage()
            setImageError('Image must be 1 MB or smaller.')
        } else {
            setImageError('')
            setImage(file)
        }
    }

    const hasSubcategories = targets.subcategories.length > 0
    const showContents = Boolean(categoryId) && (Boolean(subcategoryId) || !hasSubcategories)

    // What a tap on the notification will open, spelled out before sending.
    const nameOf = (rows, id) => rows.find((row) => String(row.id) === id)?.name
    const opens = contentId
        ? `the reading "${nameOf(targets.contents, contentId)}"`
        : subcategoryId
            ? `the content titles in "${nameOf(targets.subcategories, subcategoryId)}"`
            : categoryId
                ? `the "${nameOf(targets.categories, categoryId)}" category page`
                : 'the app'

    const askToSend = (event) => {
        event.preventDefault()
        setDone('')
        if (!title.trim() || !message.trim()) {
            setError('Title and message are required.')
            return
        }
        setError('')
        setConfirming(true)
    }

    const send = async () => {
        setConfirming(false)
        setSending(true)
        const form = new FormData()
        form.append('title', title.trim())
        form.append('message', message.trim())
        form.append('category_id', categoryId)
        form.append('subcategory_id', subcategoryId)
        form.append('content_id', contentId)
        if (image) form.append('image', image)

        try {
            const response = await apiFetch('/admin/notifications', { method: 'POST', body: form })
            const data = await response.json()
            if (data.success) {
                setDone(data.message)
                setTitle('')
                setMessage('')
                setCategoryId('')
                setSubcategoryId('')
                setContentId('')
                clearImage()
            } else {
                setError(data.message || 'Failed to send.')
            }
        } catch {
            setError('Could not reach the backend. Make sure it is running.')
        }
        setSending(false)
        list.reload()
    }

    const remove = async () => {
        await apiFetch(`/admin/notifications/${deleteTarget.id}`, { method: 'DELETE' })
        setDeleteTarget(null)
        list.reload()
    }

    const columns = [
        {
            key: 'image_url',
            label: 'Image',
            align: 'center',
            render: (row) =>
                row.image_url ? (
                    <img
                        src={assetUrl(row.image_url)}
                        alt=""
                        style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8 }}
                    />
                ) : (
                    <span className="demo__subtitle">&mdash;</span>
                ),
        },
        {
            key: 'title',
            label: 'Notification',
            render: (row) => (
                <div>
                    <strong>{row.title}</strong>
                    <div className="demo__subtitle">{row.body}</div>
                </div>
            ),
        },
        {
            key: 'target',
            label: 'Opens',
            render: (row) =>
                [row.category_name, row.subcategory_name, row.content_title]
                    .filter(Boolean)
                    .join(' > ') || 'The app',
        },
        {
            key: 'status',
            label: 'Status',
            align: 'center',
            render: (row) => (
                <span title={row.error}>
                    <Badge variant={row.status === 'sent' ? 'success' : 'danger'}>{row.status}</Badge>
                </span>
            ),
        },
        {
            key: 'created_at',
            label: 'Sent',
            align: 'center',
            render: (row) => new Date(row.created_at).toLocaleString(),
        },
        {
            key: 'actions',
            label: 'Actions',
            align: 'center',
            render: (row) => (
                <Button size="sm" variant="danger" onClick={() => setDeleteTarget(row)}>
                    Delete
                </Button>
            ),
        },
    ]

    return (
        <>
            <Card icon="fa-paper-plane" title="Send a notification" subtitle="Goes to every phone with the app">
                {!configured && (
                    <p className="demo__subtitle" role="alert" style={{ color: '#ef4444' }}>
                        Not set up yet: add the Firebase service account file on the server.
                    </p>
                )}
                <form className="ui-form ui-form--wide" onSubmit={askToSend} noValidate>
                    <div className="ui-form__grid">
                        <FormField label="Title" required id="push-title">
                            <Input
                                id="push-title"
                                value={title}
                                maxLength={100}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </FormField>

                        <FormField label="Message" required id="push-message">
                            <Textarea
                                id="push-message"
                                value={message}
                                maxLength={500}
                                rows={3}
                                onChange={(e) => setMessage(e.target.value)}
                            />
                        </FormField>

                        <FormField label="Category (optional)" id="push-category">
                            <Select
                                id="push-category"
                                value={categoryId}
                                options={toOptions('None - just open the app', targets.categories)}
                                onChange={(e) => {
                                    setCategoryId(e.target.value)
                                    setSubcategoryId('')
                                    setContentId('')
                                    setTargets({ ...targets, subcategories: [], contents: [] })
                                }}
                            />
                        </FormField>

                        {categoryId && hasSubcategories && (
                            <FormField label="Subcategory (optional)" id="push-subcategory">
                                <Select
                                    id="push-subcategory"
                                    value={subcategoryId}
                                    options={toOptions('None - open the category', targets.subcategories)}
                                    onChange={(e) => {
                                        setSubcategoryId(e.target.value)
                                        setContentId('')
                                    }}
                                />
                            </FormField>
                        )}

                        {showContents && (
                            <FormField label="Content title (optional)" id="push-content">
                                <Select
                                    id="push-content"
                                    value={contentId}
                                    options={toOptions('None - show the list', targets.contents)}
                                    onChange={(e) => setContentId(e.target.value)}
                                />
                            </FormField>
                        )}

                        <FormField
                            label="Image (optional)"
                            id="push-image"
                            className="ui-field--wide"
                            error={imageError}
                            hint="PNG, JPEG, WEBP or GIF, up to 1 MB."
                        >
                            <div className="demo__flex" style={{ alignItems: 'center', gap: 12 }}>
                                <input
                                    ref={fileInput}
                                    id="push-image"
                                    type="file"
                                    accept={IMAGE_TYPES.join(',')}
                                    onChange={pickImage}
                                    style={{ maxWidth: 260, fontSize: 13 }}
                                />
                                {image && (
                                    <Button type="button" size="sm" variant="secondary" onClick={clearImage}>
                                        Remove image
                                    </Button>
                                )}
                            </div>
                            {preview && (
                                <img
                                    src={preview}
                                    alt="Notification image preview"
                                    style={{ marginTop: 10, maxWidth: 240, borderRadius: 8 }}
                                />
                            )}
                        </FormField>
                    </div>

                    <p className="demo__subtitle">Tapping it opens {opens}.</p>
                    {error && (
                        <p className="demo__subtitle" role="alert" style={{ color: '#ef4444' }}>
                            {error}
                        </p>
                    )}
                    {done && (
                        <p className="demo__subtitle" role="status" style={{ color: '#16a34a' }}>
                            {done}
                        </p>
                    )}
                    <div className="demo__actions" style={{ justifyContent: 'flex-end' }}>
                        <Button type="submit" loading={sending}>
                            Send notification
                        </Button>
                    </div>
                </form>
            </Card>

            <div className="demo__gap" />

            <Card icon="fa-clock-rotate-left" title="Sent notifications" subtitle={`${list.total} in total`}>
                {list.error && (
                    <p className="demo__subtitle" role="alert">
                        {list.error}
                    </p>
                )}
                <Table columns={columns} data={list.rows} loading={list.loading} rowKey="id" />
                <Pagination {...list.pagination} />
            </Card>

            <Modal
                open={confirming}
                onClose={() => setConfirming(false)}
                title="Send to everyone?"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setConfirming(false)}>
                            Cancel
                        </Button>
                        <Button onClick={send}>Send</Button>
                    </>
                }
            >
                <p>
                    <strong>{title}</strong> will be sent to every phone with the app. It cannot be
                    taken back.
                </p>
            </Modal>

            <Modal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                title="Delete from history"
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
                <p>This removes the history entry. It does not remove it from phones.</p>
            </Modal>
        </>
    )
}

export default PushNotifications
