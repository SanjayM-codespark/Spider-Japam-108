import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge, Button, Card, FormField, Input, Modal, Select, Table, Pagination } from '../../components/ui/index.js'
import usePagedList from '../../hooks/usePagedList.js'
import useContentFilters from './useContentFilters.js'
import { apiFetch } from '../../api.js'
import ContentForm from './ContentForm.jsx'

// Placeholder for a field the admin has not filled in yet.
const Dash = () => <span style={{ color: 'var(--text)', opacity: 0.5 }}>&mdash;</span>

function ManageContent() {
    const navigate = useNavigate()
    const [search, setSearch] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [subcategoryId, setSubcategoryId] = useState('')
    const [deity, setDeity] = useState('')
    const [editTarget, setEditTarget] = useState(null)
    const [deleteTarget, setDeleteTarget] = useState(null)
    const [message, setMessage] = useState('')

    const { categoryOptions, subcategoryOptionsFor, subcategories, deityOptions } = useContentFilters()

    const list = usePagedList({
        path: '/admin/library-contents',
        resultKey: 'contents',
        search,
        filters: { category_id: categoryId, subcategory_id: subcategoryId, deity },
        failure: 'Failed to fetch contents.',
    })
    const { rows: contents, loading, reload } = list

    const hasFilters = Boolean(search.trim() || categoryId || subcategoryId || deity)

    const changeCategory = (value) => {
        setCategoryId(value)
        // A subcategory belongs to one category, so a chosen one that is not in
        // the new category no longer applies.
        const chosen = subcategories.find((s) => String(s.id) === subcategoryId)
        if (chosen && value && String(chosen.category_id) !== value) setSubcategoryId('')
    }

    const clearFilters = () => {
        setSearch('')
        setCategoryId('')
        setSubcategoryId('')
        setDeity('')
    }

    const handleDelete = async () => {
        if (!deleteTarget) return
        const response = await apiFetch(`/admin/library-contents/${deleteTarget.id}`, {
            method: 'DELETE',
        })
        const data = await response.json()
        if (!data.success) {
            setMessage(data.message || 'Failed to delete content.')
        }
        setDeleteTarget(null)
        reload()
    }

    // Short values are centred, free text (title, deity, short description)
    // stays left. `align` applies to the header and the cell together.
    const columns = [
        { key: 'id', label: 'ID', align: 'center' },
        { key: 'title', label: 'Title' },
        {
            key: 'category_name',
            label: 'Category',
            align: 'center',
            render: (item) =>
                item.category_name ? (
                    item.category_name
                ) : (
                    <Badge variant="warning">Uncategorised</Badge>
                ),
        },
        {
            key: 'subcategory_name',
            label: 'Subcategory',
            align: 'center',
            // Optional, so most rows have none and show a dash.
            render: (item) =>
                item.subcategory_name ? item.subcategory_name : <Dash />,
        },
        {
            key: 'deity',
            label: 'Deity',
            render: (item) =>
                item.deity ? item.deity : <Dash />,
        },
        {
            key: 'short_description',
            label: 'Short Desc',
            render: (item) => {
                const text = (item.short_description || '').trim()
                if (!text) return <Dash />
                return (
                    <span
                        title={text}
                        style={{ maxWidth: '260px', display: 'inline-block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                    >
                        {text.substring(0, 80)}{text.length > 80 ? '...' : ''}
                    </span>
                )
            },
        },
        {
            // One for each user who has opened it.
            key: 'view_count',
            label: 'Views',
            align: 'center',
            render: (item) => <Badge variant="info">{item.view_count ?? 0}</Badge>,
        },
        {
            // Every time a user opened it again.
            key: 'repeat_view_count',
            label: 'Repeat Views',
            align: 'center',
            render: (item) => <Badge variant="default">{item.repeat_view_count ?? 0}</Badge>,
        },
        {
            key: 'status',
            label: 'Status',
            align: 'center',
            render: (item) => (
                <Badge variant={item.status === 'published' ? 'success' : 'default'}>
                    {item.status === 'published' ? 'Published' : 'Draft'}
                </Badge>
            ),
        },
        {
            key: 'bead_count',
            label: 'Beads',
            align: 'center',
            // Content saved before the column existed reads as 108, which is the
            // default the form would have shown for it anyway.
            render: (item) => <Badge variant="info">{item.bead_count ?? 108}</Badge>,
        },
        {
            key: 'is_default',
            label: 'Default',
            align: 'center',
            render: (item) =>
                item.is_default ? (
                    <Badge variant="success">Default</Badge>
                ) : (
                    <span style={{ color: 'var(--text)', opacity: 0.5 }}>—</span>
                ),
        },
        {
            key: 'actions',
            label: 'Actions',
            align: 'center',
            render: (item) => (
                <div className="demo__flex" style={{ gap: '8px' }}>
                    <Button size="sm" onClick={() => setEditTarget(item)}>
                        Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => setDeleteTarget(item)}>
                        Delete
                    </Button>
                </div>
            ),
        },
    ]

    return (
        <Card icon="fa-om"
            title="Manage Content"
            subtitle={`${list.total} content item(s) - Edit opens the full form, including meaning and lesson`}
            actions={
                <div style={{ display: 'flex', gap: '8px' }}>
                    <Button size="sm" variant="secondary" onClick={reload}>
                        Reload
                    </Button>
                    <Button size="sm" onClick={() => navigate('/admin/add-content')}>
                        Add Content
                    </Button>
                </div>
            }
        >
            <div className="demo__filters">
                <FormField label="Search content" id="content-search">
                    <Input
                        id="content-search"
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search title, deity, content or meaning..."
                    />
                </FormField>
                <FormField label="Category" id="content-filter-category">
                    <Select
                        id="content-filter-category"
                        value={categoryId}
                        onChange={(e) => changeCategory(e.target.value)}
                        options={[{ value: '', label: 'All categories' }, ...categoryOptions]}
                    />
                </FormField>
                <FormField label="Subcategory" id="content-filter-subcategory">
                    <Select
                        id="content-filter-subcategory"
                        value={subcategoryId}
                        onChange={(e) => setSubcategoryId(e.target.value)}
                        options={[{ value: '', label: 'All subcategories' }, ...subcategoryOptionsFor(categoryId)]}
                    />
                </FormField>
                <FormField label="Deity" id="content-filter-deity">
                    <Select
                        id="content-filter-deity"
                        value={deity}
                        onChange={(e) => setDeity(e.target.value)}
                        options={[{ value: '', label: 'All deities' }, ...deityOptions]}
                    />
                </FormField>
                {hasFilters && (
                    <div className="demo__filters-clear">
                        <Button size="sm" variant="ghost" onClick={clearFilters}>
                            Clear filters
                        </Button>
                    </div>
                )}
            </div>

            {(list.error || message) && (
                <p className="demo__subtitle" role="alert" style={{ color: '#ef4444' }}>
                    {list.error || message}
                </p>
            )}
            <Table
                columns={columns}
                data={contents}
                loading={loading}
                rowKey="id"
                emptyMessage={hasFilters ? 'No content matches your search and filters.' : 'No records found'}
            />
            <Pagination {...list.pagination} />

            <Modal
                open={Boolean(editTarget)}
                onClose={() => setEditTarget(null)}
                title="Edit Content"
                size="lg"
            >
                {editTarget && (
                    <ContentForm
                        key={editTarget.id}
                        initial={editTarget}
                        variant="edit"
                        submitLabel="Save"
                        onSaved={() => {
                            setEditTarget(null)
                            reload()
                        }}
                        onCancel={() => setEditTarget(null)}
                    />
                )}
            </Modal>

            <Modal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                title="Delete Content"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button variant="danger" onClick={handleDelete}>
                            Delete
                        </Button>
                    </>
                }
            >
                {deleteTarget && (
                    <p>
                        Are you sure you want to delete <strong>{deleteTarget.title}</strong>?
                        Its meaning will be removed as well. This action cannot be undone.
                    </p>
                )}
            </Modal>
        </Card>
    )
}

export default ManageContent
