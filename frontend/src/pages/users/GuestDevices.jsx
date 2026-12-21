import { useState } from 'react'
import { Badge, Button, Card, Table, Pagination } from '../../components/ui/index.js'
import usePagedList from '../../hooks/usePagedList.js'
import { apiFetch } from '../../api.js'

const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : '-')

const columns = [
    { key: 'id', label: 'Device' },
    { key: 'platform', label: 'Platform' },
    { key: 'installed_at', label: 'Installed', render: (d) => formatDate(d.installed_at) },
    { key: 'last_seen_at', label: 'Last Opened', render: (d) => formatDate(d.last_seen_at) },
    { key: 'days_used', label: 'Days Used', align: 'center' },
    {
        key: 'days_left',
        label: 'Free Days Left',
        align: 'center',
        render: (d) => (d.days_left > 0 ? <Badge variant="info">{d.days_left}</Badge> : 'Ended'),
    },
]

/** Installs that have not logged in yet. */
function GuestDevices() {
    const list = usePagedList({
        path: '/admin/devices',
        resultKey: 'devices',
        failure: 'Failed to fetch devices.',
    })
    const [message, setMessage] = useState('')
    const [sending, setSending] = useState(null)

    const remind = async (device) => {
        setSending(device.id)
        setMessage('')
        try {
            const response = await apiFetch(`/admin/devices/${device.id}/remind`, { method: 'POST' })
            const data = await response.json()
            setMessage(`Device ${device.id}: ${data.message}`)
        } catch {
            setMessage('Cannot reach the server.')
        }
        setSending(null)
    }

    const actions = {
        key: 'actions',
        label: 'Action',
        align: 'center',
        render: (d) => (
            <Button size="sm" variant="secondary" disabled={d.days_left <= 0 || sending === d.id} onClick={() => remind(d)}>
                Remind
            </Button>
        ),
    }

    return (
        <Card icon="fa-mobile-screen"
            title="Using without login"
            subtitle={`${list.total} device(s)`}
            actions={
                <Button size="sm" variant="secondary" onClick={list.reload}>
                    Reload
                </Button>
            }
        >
            {list.error && (
                <p className="demo__subtitle" role="alert">
                    {list.error}
                </p>
            )}
            {message && (
                <p className="demo__subtitle" role="status">
                    {message}
                </p>
            )}
            <Table
                columns={[...columns, actions]}
                data={list.rows}
                loading={list.loading}
                rowKey="id"
                emptyMessage="No devices yet"
            />
            <Pagination {...list.pagination} />
        </Card>
    )
}

export default GuestDevices
