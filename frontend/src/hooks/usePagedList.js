import { useEffect, useState } from 'react'
import { apiFetch } from '../api.js'

export const PAGE_SIZES = [10, 25, 50, 100]

/** The value, once it has stopped changing for `delay` ms. */
function useDebounced(value, delay) {
    const [settled, setSettled] = useState(value)

    useEffect(() => {
        const timer = setTimeout(() => setSettled(value), delay)
        return () => clearTimeout(timer)
    }, [value, delay])

    return settled
}

/**
 * Loads one page of an admin list from the server.
 *
 *   const list = usePagedList({
 *       path: '/admin/library-contents',
 *       resultKey: 'contents',
 *       search,
 *       filters: { category_id: categoryId },
 *   })
 *
 * The search is sent 300 ms after typing stops. Changing the search or a filter
 * goes back to page 1, since the old page number may not exist any more. A page
 * past the end (after deleting the last item on it) is moved back by the
 * server, and the page number follows.
 *
 * Returns the rows plus what the Table and the Pagination bar need. `setRows`
 * is for updating a row in place, such as flipping a status, without a reload.
 */
function usePagedList({
    path,
    resultKey,
    search = '',
    filters = {},
    failure = 'Failed to load the list.',
    initialPageSize = 25,
}) {
    const term = useDebounced(search.trim(), 300)
    const filterKey = JSON.stringify(filters)

    // The page restarts at 1 whenever what is being listed changes. Setting state
    // while rendering is the supported way to reset state from a changed value.
    const listKey = `${path}|${term}|${filterKey}`
    const [page, setPage] = useState(1)
    const [pageSize, setPageSizeState] = useState(initialPageSize)
    const [previousKey, setPreviousKey] = useState(listKey)
    if (previousKey !== listKey) {
        setPreviousKey(listKey)
        setPage(1)
    }

    const [refresh, setRefresh] = useState(0)

    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(JSON.parse(filterKey))) {
        if (value !== '' && value !== null && value !== undefined) params.set(key, value)
    }
    if (term) params.set('search', term)
    params.set('page', page)
    params.set('limit', pageSize)
    const url = `${path}?${params.toString()}`

    // `loaded` says which request the rows belong to, so "loading" is simply
    // "the rows are not for the current request yet".
    const requestKey = `${url}#${refresh}`
    const [loaded, setLoaded] = useState({ key: null, rows: [], total: 0, totalPages: 1, error: '' })

    useEffect(() => {
        let active = true

        apiFetch(url)
            .then((response) => response.json())
            .then((data) => {
                if (!active) return
                if (data.success) {
                    const info = data.pagination || {}
                    setLoaded({
                        key: requestKey,
                        rows: data[resultKey] || [],
                        total: info.total ?? (data[resultKey] || []).length,
                        totalPages: info.totalPages || 1,
                        error: '',
                    })
                    // The server moved us back from a page that no longer exists.
                    if (info.page && info.page !== page) setPage(info.page)
                } else {
                    setLoaded((old) => ({ ...old, key: requestKey, error: data.message || failure }))
                }
            })
            .catch(() => {
                if (active) setLoaded((old) => ({ ...old, key: requestKey, error: failure }))
            })

        return () => {
            active = false
        }
        // `requestKey` already contains the url and the reload counter.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [requestKey])

    return {
        rows: loaded.rows,
        setRows: (update) => setLoaded((old) => ({ ...old, rows: update(old.rows) })),
        total: loaded.total,
        totalPages: loaded.totalPages,
        error: loaded.error,
        loading: loaded.key !== requestKey,
        page,
        pageSize,
        setPage,
        setPageSize: (size) => {
            setPageSizeState(size)
            setPage(1)
        },
        reload: () => setRefresh((count) => count + 1),
        // Everything the Pagination bar needs, to spread onto it.
        pagination: {
            page,
            totalPages: loaded.totalPages,
            total: loaded.total,
            pageSize,
            onPage: setPage,
            onPageSize: (size) => {
                setPageSizeState(size)
                setPage(1)
            },
            loading: loaded.key !== requestKey,
        },
        // Lets a page show its own failure (a failed delete) in the same place.
        setError: (message) => setLoaded((old) => ({ ...old, error: message })),
    }
}

export default usePagedList
