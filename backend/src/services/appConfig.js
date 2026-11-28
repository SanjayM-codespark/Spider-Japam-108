const crypto = require("crypto");
const { query } = require("../config/db");

// Runtime configuration that used to live in .env is stored in the settings
// table and edited from the admin panel.
//
//  - SMTP settings are shared by both environments.
//  - App URL, deep link scheme and login session length exist once per
//    environment (development / production). The admin panel's "Active
//    environment" switch (app_env) picks which profile this server uses.
//
// Values are cached in memory so synchronous callers (JWT signing, email) can
// read them; the cache is refreshed whenever the admin saves settings.

const ENVIRONMENTS = ["development", "production"];
const ENV_PREFIX = { development: "dev", production: "prod" };

const SHARED_COLUMNS = ["smtp_host", "smtp_port", "smtp_user", "smtp_pass", "smtp_from"];
const PROFILE_FIELDS = ["app_url", "deep_link_scheme", "jwt_expires_in"];
const PROFILE_COLUMNS = ENVIRONMENTS.flatMap((env) =>
    PROFILE_FIELDS.map((field) => `${ENV_PREFIX[env]}_${field}`)
);
const CONFIG_COLUMNS = [...SHARED_COLUMNS, ...PROFILE_COLUMNS];

let cache = null;
const listeners = new Set();

function envValue(name) {
    return (process.env[name] || "").trim();
}

function normalizeEnv(value) {
    return ENVIRONMENTS.includes(value) ? value : "development";
}

/**
 * Adds the config columns, moves single-profile values from the previous
 * layout into the development profile, then copies any values still present
 * in .env into empty columns (a one-time import, so existing setups keep
 * working). After that the .env entries can be left blank.
 */
async function migrateAppConfig() {
    for (const col of CONFIG_COLUMNS) {
        await query(`ALTER TABLE settings ADD COLUMN IF NOT EXISTS ${col} TEXT DEFAULT ''`);
    }
    await query(`ALTER TABLE settings ADD COLUMN IF NOT EXISTS jwt_secret TEXT DEFAULT ''`);
    const hasAppEnv = await query(
        `SELECT 1 FROM information_schema.columns
         WHERE table_name = 'settings' AND column_name = 'app_env'`
    );
    if (hasAppEnv.rowCount === 0) {
        await query(`ALTER TABLE settings ADD COLUMN app_env TEXT DEFAULT 'development'`);
        // First start on this database: guess the environment from the app URL
        // in .env (a localhost URL means local development). Changeable later
        // in the admin panel.
        const url = envValue("APP_URL");
        const initialEnv = url && !/\/\/(localhost|127\.0\.0\.1)([:/]|$)/i.test(url) ? "production" : "development";
        await query(`UPDATE settings SET app_env = $1 WHERE id = 1`, [initialEnv]);
    }

    // Earlier layout had one unprefixed profile; it held the development values.
    const legacy = await query(
        `SELECT column_name FROM information_schema.columns
         WHERE table_name = 'settings' AND column_name = ANY($1)`,
        [PROFILE_FIELDS]
    );
    for (const { column_name: field } of legacy.rows) {
        await query(
            `UPDATE settings SET dev_${field} = ${field}
             WHERE id = 1 AND COALESCE(dev_${field}, '') = ''`
        );
        await query(`ALTER TABLE settings DROP COLUMN ${field}`);
    }

    const result = await query(
        `SELECT ${CONFIG_COLUMNS.join(", ")}, jwt_secret, app_env FROM settings WHERE id = 1`
    );
    const row = result.rows[0];
    if (!row) return;

    const prefix = ENV_PREFIX[normalizeEnv(row.app_env)];
    const updates = {};
    for (const col of SHARED_COLUMNS) {
        const fromEnv = envValue(col.toUpperCase());
        if (!row[col] && fromEnv) updates[col] = fromEnv;
    }
    for (const field of PROFILE_FIELDS) {
        const col = `${prefix}_${field}`;
        const fromEnv = envValue(field.toUpperCase());
        if (!row[col] && fromEnv) updates[col] = fromEnv;
    }
    // Keep an existing JWT_SECRET so issued tokens stay valid; otherwise
    // generate one. It is never sent to the admin panel.
    if (!row.jwt_secret) {
        updates.jwt_secret = envValue("JWT_SECRET") || crypto.randomBytes(48).toString("hex");
    }

    const keys = Object.keys(updates);
    if (keys.length) {
        const sets = keys.map((k, i) => `${k} = $${i + 1}`).join(", ");
        await query(`UPDATE settings SET ${sets} WHERE id = 1`, keys.map((k) => updates[k]));
        console.log(`[config] imported into settings: ${keys.join(", ")}`);
    }
}

async function loadAppConfig() {
    const result = await query(
        `SELECT ${CONFIG_COLUMNS.join(", ")}, jwt_secret, app_env FROM settings WHERE id = 1`
    );
    const row = result.rows[0] || {};
    const appEnv = normalizeEnv(row.app_env);
    const prefix = ENV_PREFIX[appEnv];
    cache = {
        appEnv,
        smtpHost: row.smtp_host || "",
        smtpPort: parseInt(row.smtp_port || "587", 10) || 587,
        smtpUser: row.smtp_user || "",
        smtpPass: row.smtp_pass || "",
        smtpFrom: row.smtp_from || "",
        appUrl: (row[`${prefix}_app_url`] || "").replace(/\/+$/, ""),
        deepLinkScheme: row[`${prefix}_deep_link_scheme`] || "",
        jwtExpiresIn: row[`${prefix}_jwt_expires_in`] || "7d",
        jwtSecret: row.jwt_secret || "",
    };
    console.log(`[config] active environment: ${appEnv}`);
    for (const fn of listeners) fn(cache);
    return cache;
}

/** Returns the cached config, or null before the database is ready. */
function getAppConfig() {
    return cache;
}

function onAppConfigChange(fn) {
    listeners.add(fn);
}

module.exports = {
    ENVIRONMENTS,
    ENV_PREFIX,
    SHARED_COLUMNS,
    PROFILE_FIELDS,
    CONFIG_COLUMNS,
    normalizeEnv,
    migrateAppConfig,
    loadAppConfig,
    getAppConfig,
    onAppConfigChange,
};
