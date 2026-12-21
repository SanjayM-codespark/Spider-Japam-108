const fs = require("fs");
const path = require("path");

/**
 * Logs every API call: which API (method and path), its parameters (query and
 * body), who called it, and the response (status and body).
 *
 * One JSON object per line is appended to logs/api-YYYY-MM-DD.log, a new file
 * each day. Files older than API_LOG_DAYS (default 14) are deleted at start-up.
 *
 * Secrets never reach the file: passwords, tokens, keys and the like are
 * replaced with [redacted] wherever they appear in the parameters or response.
 *
 * Settings (backend/.env, all optional):
 *   API_LOG=off          turn the log off
 *   API_LOG_CONSOLE=1    also print each call to the console
 *   API_LOG_DAYS=14      how many days of files to keep
 *   API_LOG_MAX=4000     longest response/body saved per call, in characters
 */

const LOG_DIR = path.join(__dirname, "..", "..", "logs");
const MAX_TEXT = 500;
const MAX_ITEMS = 20;
const MAX_DEPTH = 6;

// Matches key names such as password, smtp_pass, access_token, Authorization,
// deepseek_api_key, jwt_secret and razorpay_live_key.
const SENSITIVE = /pass|secret|token|authorization|api[-_]?key|jwt|cvv|(^|[_-])(otp|key|card)($|[_-])/i;

/** A copy of the value that is safe to write down: secrets masked, size capped. */
function scrub(value, depth = 0) {
    if (value === null || value === undefined) return value;
    if (typeof value === "string") {
        return value.length > MAX_TEXT ? `${value.slice(0, MAX_TEXT)}... (${value.length} characters)` : value;
    }
    if (typeof value !== "object") return value;
    if (Buffer.isBuffer(value)) return `(binary, ${value.length} bytes)`;
    if (depth >= MAX_DEPTH) return "(too deep)";

    if (Array.isArray(value)) {
        const items = value.slice(0, MAX_ITEMS).map((item) => scrub(item, depth + 1));
        if (value.length > MAX_ITEMS) items.push(`(+${value.length - MAX_ITEMS} more)`);
        return items;
    }

    const copy = {};
    for (const [key, item] of Object.entries(value)) {
        copy[key] = SENSITIVE.test(key) && item ? "[redacted]" : scrub(item, depth + 1);
    }
    return copy;
}

const enabled = () => String(process.env.API_LOG || "").toLowerCase() !== "off";
const maxLength = () => parseInt(process.env.API_LOG_MAX || "4000", 10) || 4000;

/** Caps a scrubbed value; past the limit it becomes a text preview. */
function cap(value) {
    if (value === undefined) return undefined;
    const text = JSON.stringify(value);
    return text.length <= maxLength() ? value : `${text.slice(0, maxLength())}... (${text.length} characters)`;
}

const fileFor = (date) => path.join(LOG_DIR, `api-${date.toISOString().slice(0, 10)}.log`);

function write(entry) {
    const line = JSON.stringify(entry);
    try {
        fs.mkdirSync(LOG_DIR, { recursive: true });
        fs.appendFile(fileFor(new Date()), line + "\n", () => {});
    } catch {
        // Logging must never take the server down.
    }
    if (process.env.API_LOG_CONSOLE === "1") console.log(`[api] ${line}`);
}

/** Deletes day files older than the retention period. */
function pruneOldLogs() {
    const days = parseInt(process.env.API_LOG_DAYS || "14", 10) || 14;
    const cutoff = Date.now() - days * 86400000;
    try {
        for (const name of fs.readdirSync(LOG_DIR)) {
            const file = path.join(LOG_DIR, name);
            if (/^api-\d{4}-\d{2}-\d{2}\.log$/.test(name) && fs.statSync(file).mtimeMs < cutoff) {
                fs.unlinkSync(file);
            }
        }
    } catch {
        // No log folder yet, nothing to prune.
    }
}

/**
 * The address the caller used, such as https://host/japam108/api/help. Behind a
 * proxy the public scheme and host come in the X-Forwarded headers.
 */
function fullUrl(req) {
    const protocol = (req.get("x-forwarded-proto") || req.protocol).split(",")[0].trim();
    const host = (req.get("x-forwarded-host") || req.get("host") || "").split(",")[0].trim();
    return `${protocol}://${host}${req.originalUrl || req.url}`;
}

/** Express middleware; mount it before the API routes. */
function apiLogger(req, res, next) {
    // Only API calls; uploaded pictures and the admin panel's files are skipped.
    if (!enabled() || !/^(\/[^/]+)?\/api(\/|$)/.test(req.path)) return next();

    const started = Date.now();
    let responseBody;

    // res.json ends in res.send, so wrapping send sees every JSON/text answer.
    const send = res.send.bind(res);
    res.send = (body) => {
        responseBody = body;
        return send(body);
    };

    res.on("finish", () => {
        let response = responseBody;
        if (typeof response === "string") {
            try {
                response = JSON.parse(response);
            } catch {
                // Not JSON (HTML, plain text): keep as text.
            }
        }

        const caller = req.admin || req.user;
        write({
            time: new Date(started).toISOString(),
            api: `${req.method} ${fullUrl(req).split("?")[0]}`,
            params: {
                query: Object.keys(req.query || {}).length ? cap(scrub(req.query)) : undefined,
                body: req.body && Object.keys(req.body).length ? cap(scrub(req.body)) : undefined,
                file: req.file
                    ? { field: req.file.fieldname, type: req.file.mimetype, size: req.file.size }
                    : undefined,
            },
            caller: caller ? cap(scrub({ id: caller.id, role: caller.role, username: caller.username })) : undefined,
            ip: req.ip,
            status: res.statusCode,
            ms: Date.now() - started,
            response: cap(scrub(response)),
        });
    });

    next();
}

pruneOldLogs();

module.exports = { apiLogger, scrub, fullUrl };
