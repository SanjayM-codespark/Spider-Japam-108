/** SQL for the whole days a device row `d` has had the app. */
const DAYS_USED = "FLOOR(EXTRACT(EPOCH FROM NOW() - d.installed_at) / 86400)::int";

/** SQL for the free days a device row `d` has left, given settings row `s`. */
const DAYS_LEFT = `GREATEST(0, s.free_trial_days - ${DAYS_USED})`;

module.exports = { DAYS_USED, DAYS_LEFT };
