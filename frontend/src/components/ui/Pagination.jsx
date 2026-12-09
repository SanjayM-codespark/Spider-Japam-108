import { PAGE_SIZES } from '../../hooks/usePagedList.js'

/**
 * The page numbers to show: always the first and last, and a few around the
 * current one, with null standing for a gap ("...").
 */
function visiblePages(page, totalPages) {
    const wanted = new Set([1, totalPages, page - 1, page, page + 1])
    if (page <= 3) [2, 3, 4].forEach((n) => wanted.add(n))
    if (page >= totalPages - 2) [totalPages - 3, totalPages - 2, totalPages - 1].forEach((n) => wanted.add(n))

    const pages = [...wanted].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b)
    return pages.flatMap((n, i) => (i > 0 && n - pages[i - 1] > 1 ? [null, n] : [n]))
}

/**
 * Page controls for a Table: "Showing 26-50 of 375", a rows-per-page choice,
 * and previous / numbered / next buttons. Pair it with usePagedList.
 */
function Pagination({ page, totalPages, total, pageSize, onPage, onPageSize, loading = false }) {
    if (total === 0) return null

    const first = (page - 1) * pageSize + 1
    const last = Math.min(page * pageSize, total)

    return (
        <nav className="ui-pagination" aria-label="Pagination">
            <span className="ui-pagination__info">
                Showing {first}-{last} of {total}
            </span>

            <label className="ui-pagination__size">
                Rows per page
                <select
                    className="ui-select"
                    value={pageSize}
                    onChange={(e) => onPageSize(Number(e.target.value))}
                    aria-label="Rows per page"
                >
                    {PAGE_SIZES.map((size) => (
                        <option key={size} value={size}>
                            {size}
                        </option>
                    ))}
                </select>
            </label>

            {totalPages > 1 && (
                <div className="ui-pagination__pages">
                    <button
                        type="button"
                        className="ui-pagination__btn"
                        onClick={() => onPage(page - 1)}
                        disabled={page <= 1 || loading}
                    >
                        Previous
                    </button>
                    {visiblePages(page, totalPages).map((n, index) =>
                        n === null ? (
                            <span key={`gap-${index}`} className="ui-pagination__gap">
                                &hellip;
                            </span>
                        ) : (
                            <button
                                key={n}
                                type="button"
                                className={`ui-pagination__btn${n === page ? ' ui-pagination__btn--active' : ''}`}
                                onClick={() => onPage(n)}
                                disabled={loading}
                                aria-current={n === page ? 'page' : undefined}
                            >
                                {n}
                            </button>
                        ),
                    )}
                    <button
                        type="button"
                        className="ui-pagination__btn"
                        onClick={() => onPage(page + 1)}
                        disabled={page >= totalPages || loading}
                    >
                        Next
                    </button>
                </div>
            )}
        </nav>
    )
}

export default Pagination
