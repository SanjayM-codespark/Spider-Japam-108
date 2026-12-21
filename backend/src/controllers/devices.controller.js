const { query } = require("../config/db");
const { paginateQuery } = require("../utils/pagination");
const { DAYS_USED, DAYS_LEFT } = require("../utils/freeTrial");
const fcm = require("../services/fcm");

/**
 * Records that the app is on a device and says how much free use it has left.
 * The first call fixes the install date, so reinstalling does not start over.
 */
async function registerDevice(req, res) {
    const deviceId = String(req.body?.device_id || "").trim();
    const platform = String(req.body?.platform || "").trim().slice(0, 20);

    if (!/^[\w.:-]{8,100}$/.test(deviceId)) {
        return res.status(400).json({ success: false, message: "A valid device id is required." });
    }

    try {
        await query(
            `INSERT INTO app_devices (device_id, platform, user_id)
             VALUES ($1, $2, (SELECT id FROM users WHERE id = $3))
             ON CONFLICT (device_id) DO UPDATE SET
                 platform = EXCLUDED.platform,
                 user_id = COALESCE(EXCLUDED.user_id, app_devices.user_id),
                 last_seen_at = NOW()`,
            [deviceId, platform, req.user?.id ?? null],
        );
        const result = await query(
            `SELECT s.free_trial_days AS trial_days, ${DAYS_LEFT} AS days_left,
                    d.installed_at + make_interval(days => s.free_trial_days) AS ends_at
             FROM app_devices d CROSS JOIN settings s
             WHERE d.device_id = $1 AND s.id = 1`,
            [deviceId],
        );
        // A reminder the admin asked for is handed over once.
        const asked = await query(
            `UPDATE app_devices SET remind_requested_at = NULL
             WHERE device_id = $1 AND remind_requested_at IS NOT NULL`,
            [deviceId],
        );
        return res.json({
            success: true,
            trial: result.rows[0],
            remind: asked.rowCount > 0 && !req.user,
        });
    } catch (err) {
        console.error("Register device error:", err);
        return res.status(500).json({ success: false, message: "Failed to register the device." });
    }
}

/** Devices nobody has signed in on, for the admin panel's users page. */
async function listGuestDevices(req, res) {
    const from = "FROM app_devices d CROSS JOIN settings s WHERE d.user_id IS NULL AND s.id = 1";
    try {
        const { rows, pagination } = await paginateQuery(query, req, {
            sql: `SELECT d.id, d.platform, d.installed_at, d.last_seen_at,
                         ${DAYS_USED} AS days_used, ${DAYS_LEFT} AS days_left
                  ${from} ORDER BY d.installed_at DESC, d.id DESC`,
            countSql: `SELECT COUNT(*)::int AS total ${from}`,
            params: [],
        });
        return res.json({ success: true, devices: rows, ...(pagination && { pagination }) });
    } catch (err) {
        console.error("List guest devices error:", err);
        return res.status(500).json({ success: false, message: "Failed to fetch devices." });
    }
}

/**
 * POST /api/admin/devices/:id/remind: shows the free days reminder on one
 * phone, by push now and in the app the next time it is opened.
 */
async function remindDevice(req, res) {
    const id = /^\d{1,9}$/.test(req.params.id) ? Number(req.params.id) : 0;
    try {
        const { rows } = await query(
            `UPDATE app_devices d SET remind_requested_at = NOW()
             FROM settings s
             WHERE d.id = $1 AND d.user_id IS NULL AND s.id = 1 AND ${DAYS_LEFT} > 0
             RETURNING d.device_id, ${DAYS_LEFT} AS days_left`,
            [id],
        );
        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "That device has logged in or its free period has ended.",
            });
        }

        let pushed = false;
        if (fcm.isConfigured()) {
            try {
                await fcm.sendToDevice(rows[0].device_id, {
                    title: "Free use",
                    body: `${rows[0].days_left} days of free use left. Log in to unlock more features.`,
                    data: { reminder: "trial" },
                });
                pushed = true;
            } catch (err) {
                console.error("Reminder push failed:", err.message);
            }
        }
        return res.json({
            success: true,
            message: pushed
                ? "Reminder sent."
                : "Push could not be sent. The reminder will show when the app is next opened.",
        });
    } catch (err) {
        console.error("Remind device error:", err);
        return res.status(500).json({ success: false, message: "Failed to send the reminder." });
    }
}

module.exports = { registerDevice, listGuestDevices, remindDevice };
