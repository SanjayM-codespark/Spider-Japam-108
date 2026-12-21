const { query } = require("../config/db");
const {
    ENVIRONMENTS,
    ENV_PREFIX,
    PROFILE_FIELDS,
    CONFIG_COLUMNS,
    normalizeEnv,
    loadAppConfig,
} = require("../services/appConfig");

const MODES = ["live", "test"];

async function readSettingsRow() {
    const result = await query("SELECT * FROM settings WHERE id = 1");
    return result.rows[0] || {};
}

/**
 * Public settings (no auth): only what the website and the app need to show.
 * Credentials are never included here.
 */
async function getPublicSettings(req, res) {
    try {
        const row = await readSettingsRow();
        return res.json({
            success: true,
            settings: {
                app_name: row.app_name || "Japam108",
                playstore_link: row.playstore_link || "",
                app_store_link: row.app_store_link || "",
            },
        });
    } catch (err) {
        console.error("Get public settings error:", err);
        return res.status(500).json({ success: false, message: "Failed to fetch settings." });
    }
}

/** Full settings for the admin panel (requires an admin token). */
async function getSettings(req, res) {
    try {
        const row = await readSettingsRow();

        return res.json({
            success: true,
            settings: {
                app_name: row.app_name || "Japam108",
                playstore_link: row.playstore_link || "",
                app_store_link: row.app_store_link || "",
                updated_at: row.updated_at || null,
                free_trial_days: row.free_trial_days ?? 90,
                razorpay: {
                    mode: MODES.includes(row.razorpay_mode) ? row.razorpay_mode : "test",
                    live: {
                        key: row.razorpay_live_key || "",
                        secret: row.razorpay_live_secret || "",
                    },
                    test: {
                        key: row.razorpay_test_key || "",
                        secret: row.razorpay_test_secret || "",
                    },
                },
                smtp: {
                    host: row.smtp_host || "",
                    port: row.smtp_port || "",
                    user: row.smtp_user || "",
                    pass: row.smtp_pass || "",
                    from: row.smtp_from || "",
                },
                deepseek_api_key: row.deepseek_api_key || "",
                app_env: normalizeEnv(row.app_env),
                environments: Object.fromEntries(
                    ENVIRONMENTS.map((env) => [
                        env,
                        Object.fromEntries(
                            PROFILE_FIELDS.map((field) => [field, row[`${ENV_PREFIX[env]}_${field}`] || ""])
                        ),
                    ])
                ),
            },
        });
    } catch (err) {
        console.error("Get settings error:", err);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch settings.",
        });
    }
}

function text(value, fallback) {
    return String(value ?? fallback ?? "").trim();
}

async function updateSettings(req, res) {
    const body = req.body || {};

    try {
        const row = await readSettingsRow();

        const app_name = text(body.app_name, row.app_name || "Japam108");
        if (!app_name) {
            return res.status(400).json({
                success: false,
                message: "App name is required.",
            });
        }

        const smtp_port = text(body.smtp_port, row.smtp_port);
        if (smtp_port && !/^\d{1,5}$/.test(smtp_port)) {
            return res.status(400).json({ success: false, message: "SMTP port must be a number." });
        }

        for (const env of ENVIRONMENTS) {
            const col = `${ENV_PREFIX[env]}_jwt_expires_in`;
            const value = text(body[col], row[col]);
            if (value && !/^\d+\s*[smhdwy]?$/i.test(value)) {
                return res.status(400).json({
                    success: false,
                    message: `Login session length (${env}) must look like 7d, 12h or 3600.`,
                });
            }
        }

        const free_trial_days = Number(text(body.free_trial_days, row.free_trial_days ?? 90) || NaN);
        if (!Number.isInteger(free_trial_days) || free_trial_days < 0 || free_trial_days > 3650) {
            return res.status(400).json({
                success: false,
                message: "Free days must be a whole number from 0 to 3650.",
            });
        }

        const razorpay_mode = MODES.includes(body.razorpay_mode)
            ? body.razorpay_mode
            : MODES.includes(row.razorpay_mode)
                ? row.razorpay_mode
                : "test";

        const values = {
            app_name,
            free_trial_days,
            playstore_link: text(body.playstore_link, row.playstore_link),
            app_store_link: text(body.app_store_link, row.app_store_link),
            razorpay_live_key: text(body.razorpay_live_key, row.razorpay_live_key),
            razorpay_live_secret: text(body.razorpay_live_secret, row.razorpay_live_secret),
            razorpay_test_key: text(body.razorpay_test_key, row.razorpay_test_key),
            razorpay_test_secret: text(body.razorpay_test_secret, row.razorpay_test_secret),
            razorpay_mode,
            deepseek_api_key: text(body.deepseek_api_key, row.deepseek_api_key),
            app_env: ENVIRONMENTS.includes(body.app_env) ? body.app_env : normalizeEnv(row.app_env),
        };
        for (const col of CONFIG_COLUMNS) {
            values[col] = text(body[col], row[col]);
        }
        values.smtp_port = smtp_port;

        const keys = Object.keys(values);
        const sets = keys.map((k, i) => `${k} = $${i + 1}`).join(", ");
        await query(
            `UPDATE settings SET ${sets}, updated_at = NOW() WHERE id = 1`,
            keys.map((k) => values[k])
        );

        await loadAppConfig();

        return res.json({
            success: true,
            message: "Settings updated.",
        });
    } catch (err) {
        console.error("Update settings error:", err);
        return res.status(500).json({
            success: false,
            message: "Failed to update settings.",
        });
    }
}

module.exports = { getPublicSettings, getSettings, updateSettings };
