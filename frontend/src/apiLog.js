// Logs every API call the admin panel makes: the API (method and path), its
// parameters, and the response, in the browser console under a collapsed
// "API" line you can open.
//
// On while running `npm run dev`. On a deployed panel, switch it on from the
// console with:   localStorage.apiLog = '1'    (and off with: delete localStorage.apiLog)
//
// The last 200 calls are also kept in window.apiLog, so you can copy them to
// send to someone:   copy(JSON.stringify(window.apiLog, null, 2))
//
// Passwords, tokens and keys are masked as [redacted] before anything is kept.

const MAX_TEXT = 500
const MAX_ITEMS = 20
const MAX_DEPTH = 6
const KEEP = 200

// Names such as password, smtp_pass, token, Authorization, deepseek_api_key.
const SENSITIVE = /pass|secret|token|authorization|api[-_]?key|jwt|cvv|(^|[_-])(otp|key|card)($|[_-])/i

const isOn = () => {
    try {
        return Boolean(import.meta.env?.DEV) || localStorage.getItem('apiLog') === '1'
    } catch {
        return false
    }
}

function scrub(value, depth = 0) {
    if (value === null || value === undefined) return value
    if (typeof value === 'string') {
        return value.length > MAX_TEXT ? `${value.slice(0, MAX_TEXT)}... (${value.length} characters)` : value
    }
    if (typeof value !== 'object') return value
    if (depth >= MAX_DEPTH) return '(too deep)'

    if (Array.isArray(value)) {
        const items = value.slice(0, MAX_ITEMS).map((item) => scrub(item, depth + 1))
        if (value.length > MAX_ITEMS) items.push(`(+${value.length - MAX_ITEMS} more)`)
        return items
    }

    const copy = {}
    for (const [key, item] of Object.entries(value)) {
        copy[key] = SENSITIVE.test(key) && item ? '[redacted]' : scrub(item, depth + 1)
    }
    return copy
}

/** What was sent: the query string plus the body, with uploads shown by name. */
function describeParams(url, options) {
    const params = {}
    const query = Object.fromEntries(new URL(url, window.location.origin).searchParams)
    if (Object.keys(query).length) params.query = scrub(query)

    const body = options?.body
    if (typeof FormData !== 'undefined' && body instanceof FormData) {
        params.body = Object.fromEntries(
            [...body.entries()].map(([key, item]) => [
                key,
                item instanceof File ? `(file ${item.name}, ${item.size} bytes)` : item,
            ]),
        )
        params.body = scrub(params.body)
    } else if (typeof body === 'string') {
        try {
            params.body = scrub(JSON.parse(body))
        } catch {
            params.body = scrub(body)
        }
    }
    return params
}

async function describeResponse(response) {
    const type = response.headers.get('content-type') || ''
    if (!type.includes('json') && !type.includes('text')) return `(${type || 'no content type'})`
    const text = await response.clone().text()
    try {
        return scrub(JSON.parse(text))
    } catch {
        return scrub(text)
    }
}

function record(entry) {
    const list = (window.apiLog = window.apiLog || [])
    list.push(entry)
    if (list.length > KEEP) list.shift()

    const label = `API ${entry.api} ${entry.status ?? 'failed'} ${entry.ms}ms`
    console.groupCollapsed(label)
    console.log('params', entry.params)
    console.log('response', entry.response)
    console.groupEnd()
}

/** fetch, with the call logged. Behaves exactly like fetch when logging is off. */
export async function loggedFetch(url, options) {
    if (!isOn()) return fetch(url, options)

    const started = performance.now()
    const method = (options?.method || 'GET').toUpperCase()
    const address = new URL(String(url), window.location.origin).href.split('?')[0]
    const entry = { time: new Date().toISOString(), api: `${method} ${address}`, params: describeParams(String(url), options) }

    try {
        const response = await fetch(url, options)
        record({ ...entry, status: response.status, ms: Math.round(performance.now() - started), response: await describeResponse(response) })
        return response
    } catch (err) {
        record({ ...entry, ms: Math.round(performance.now() - started), response: `Network error: ${err.message}` })
        throw err
    }
}
