import { useState } from 'react'
import { Badge, Button, Card, FormField, Input, Modal, Table, Pagination } from '../../components/ui/index.js'
import usePagedList from '../../hooks/usePagedList.js'
import { apiFetch } from '../../api.js'
import UserForm from './UserForm.jsx'
import GuestDevices from './GuestDevices.jsx'

const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : '-')

function ManageUsers({ plan = 'all', title }) {
    const [search, setSearch] = useState('')
    const [viewTarget, setViewTarget] = useState(null)
    const [editTarget, setEditTarget] = useState(null)
    const [undoTarget, setUndoTarget] = useState(null)
    const [message, setMessage] = useState('')

    const list = usePagedList({
        path: '/admin/users',
        resultKey: 'users',
        search,
        filters: { plan },
        failure: 'Failed to fetch users.',
    })
    const { rows: users, loading, reload } = list

    const fetchOne = async (id) => {
        const response = await apiFetch(`/admin/users/${id}`)
        const data = await response.json()
        if (!data.success) {
            setMessage(data.message || 'Failed to fetch user.')
            return null
        }
        return data.user
    }

    const openView = async (user) => {
        const full = await fetchOne(user.id)
        if (full) setViewTarget(full)
    }

    const openEdit = async (user) => {
        const full = await fetchOne(user.id)
        if (full) setEditTarget(full)
    }

    const handleDelete = async () => {
        if (!undoTarget) return
        const response = await apiFetch(`/admin/users/${undoTarget.id}`, { method: 'DELETE' })
        const data = await response.json()
        if (!data.success) {
            setMessage(data.message || 'Failed to delete user.')
        }
        setUndoTarget(null)
        reload()
    }

    const handleUndo = async () => {
        if (!undoTarget) return
        const response = await apiFetch(`/admin/users/${undoTarget.id}/restore`, { method: 'PUT' })
        const data = await response.json()
        if (!data.success) {
            setMessage(data.message || 'Failed to restore user.')
        }
        setUndoTarget(null)
        reload()
    }

    const isDeletedPlan = plan === 'deleted'

    // Short values are centred, free text (name, email) stays left.
    // `align` applies to the header and the cell together.
    const columns = [
        { key: 'id', label: 'ID', align: 'center' },
        {
            key: 'name',
            label: 'Name',
            render: (user) => (
                <Button size="sm" variant="ghost" onClick={() => openView(user)}>
                    {user.name}
                </Button>
            ),
        },
        { key: 'email', label: 'Email', render: (user) => user.email || '-' },
        { key: 'phone', label: 'Mobile' },
        {
            key: 'mantra_count',
            label: 'Mantra Count',
            align: 'center',
            render: (user) => user.mantra_count > 0 ? (
                <Badge variant="info">{user.mantra_count}</Badge>
            ) : (
                <span style={{ color: 'var(--text)', opacity: 0.5 }}>0</span>
            ),
        },
        {
            key: 'days_used',
            label: 'Days Used',
            align: 'center',
            render: (user) => user.days_used ?? '-',
        },
        {
            key: 'days_left',
            label: 'Free Days Left',
            align: 'center',
            render: (user) => user.days_left ?? '-',
        },
        {
            key: 'actions',
            label: 'Actions',
            align: 'center',
            render: (user) => {
                if (isDeletedPlan) {
                    return (
                        <div className="demo__flex">
                            <Button size="sm" variant="primary" onClick={() => setUndoTarget(user)}>
                                Undo
                            </Button>
                        </div>
                    )
                }
                return (
                    <div className="demo__flex">
                        <Button size="sm" variant="secondary" onClick={() => openView(user)}>
                            View
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => openEdit(user)}>
                            Edit
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => setUndoTarget(user)}>
                            Delete
                        </Button>
                    </div>
                )
            },
        },
    ]

    return (
        <>
        <Card icon="fa-user-group"
            title={title}
            subtitle={`${list.total} member(s) from the database`}
            actions={
                <Button size="sm" variant="secondary" onClick={reload}>
                    Reload
                </Button>
            }
        >
            <div className="demo__toolbar">
                <FormField label="Search users" id="user-search">
                    <Input
                        id="user-search"
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name or email..."
                    />
                </FormField>
            </div>

            {(list.error || message) && (
                <p className="demo__subtitle" role="alert">
                    {list.error || message}
                </p>
            )}
            <Table
                columns={columns}
                data={users}
                loading={loading}
                rowKey="id"
                emptyMessage={search ? 'No users match your search.' : 'No records found'}
            />
            <Pagination {...list.pagination} />

            <Modal
                open={Boolean(viewTarget)}
                onClose={() => setViewTarget(null)}
                title="User Details"
                size="sm"
            >
                {viewTarget && (
                    <div className="demo__flex demo__user-details">
                        <div>
                            <strong>ID</strong>
                            <span>{viewTarget.id}</span>
                        </div>
                        <div>
                            <strong>Name</strong>
                            <span>{viewTarget.name}</span>
                        </div>
                        <div>
                            <strong>Email</strong>
                            <span>{viewTarget.email || '-'}</span>
                        </div>
                        <div>
                            <strong>Mobile</strong>
                            <span>{viewTarget.phone || '—'}</span>
                        </div>
                        <div>
                            <strong>Joined</strong>
                            <span>
                                {viewTarget.created_at
                                    ? new Date(viewTarget.created_at).toLocaleString()
                                    : '-'}
                            </span>
                        </div>
                    </div>
                )}
            </Modal>

            <Modal
                open={Boolean(editTarget)}
                onClose={() => setEditTarget(null)}
                title="Edit User"
                size="sm"
                footer={
                    <Button variant="ghost" onClick={() => setEditTarget(null)}>
                        Cancel
                    </Button>
                }
            >
                {editTarget && (
                    <UserForm
                        initial={editTarget}
                        submitLabel="Update user"
                        onSaved={() => {
                            setEditTarget(null)
                            reload()
                        }}
                    />
                )}
            </Modal>

            <Modal
                open={Boolean(undoTarget)}
                onClose={() => setUndoTarget(null)}
                title="Delete User"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setUndoTarget(null)}>
                            Cancel
                        </Button>
                        <Button variant="danger" onClick={handleDelete}>
                            Delete
                        </Button>
                    </>
                }
            >
                {undoTarget && (
                    <p>
                        Are you sure you want to delete <strong>{undoTarget.name}</strong> (
                        {undoTarget.email || undoTarget.phone})? This action cannot be undone.
                    </p>
                )}
            </Modal>

            <Modal
                open={Boolean(undoTarget)}
                onClose={() => setUndoTarget(null)}
                title="Restore User"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setUndoTarget(null)}>
                            Cancel
                        </Button>
                        <Button variant="primary" onClick={handleUndo}>
                            Restore
                        </Button>
                    </>
                }
            >
                {undoTarget && (
                    <p>
                        Are you sure you want to restore <strong>{undoTarget.name}</strong> (
                        {undoTarget.email || undoTarget.phone})? This will allow them to log in again.
                    </p>
                )}
            </Modal>
        </Card>
        {plan === 'all' && <GuestDevices />}
        </>
    )
}

export default ManageUsers
