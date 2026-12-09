/**
 * Paging for the admin list endpoints.
 *
 * A request opts in by sending `page` (and optionally `limit`, default 25, at
 * most 100). Without `page` the endpoint answers exactly as before, with every
 * row, because other screens (the category and subcategory pickers) need the
 * whole list.
 *
 * With paging the response gains
 *   pagination: { page, limit, total, totalPages }
 * and a page past the end is moved back to the last page.
 */

const DEFAULT_LIMIT = 25;
const MAX_LIMIT = 100;

const positiveInt = (value) => (/^\d+$/.test(String(value)) ? Number(value) : null);

function readPaging(req) {
    if (req.query.page === undefined) return null;
    return {
        page: Math.max(1, positiveInt(req.query.page) || 1),
        limit: Math.min(MAX_LIMIT, Math.max(1, positiveInt(req.query.limit) || DEFAULT_LIMIT)),
    };
}

/**
 * Runs a list query, one page of it when the request asks for paging.
 *
 * `sql` is the full SELECT with its ORDER BY and no LIMIT; `countSql` counts the
 * same rows and returns one column named total. Both use the same `params`.
 *
 * Returns { rows, pagination } where pagination is null when not paging.
 */
async function paginateQuery(query, req, { sql, countSql, params = [] }) {
    const paging = readPaging(req);
    if (!paging) {
        return { rows: (await query(sql, params)).rows, pagination: null };
    }

    const total = Number((await query(countSql, params)).rows[0].total);
    const totalPages = Math.max(1, Math.ceil(total / paging.limit));
    const page = Math.min(paging.page, totalPages);

    const result = await query(`${sql} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`, [
        ...params,
        paging.limit,
        (page - 1) * paging.limit,
    ]);
    return { rows: result.rows, pagination: { page, limit: paging.limit, total, totalPages } };
}

module.exports = { paginateQuery, readPaging };
