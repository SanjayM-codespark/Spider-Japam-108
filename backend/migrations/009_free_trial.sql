-- The app can be used without an account for a number of days from when it is
-- first installed on a device.
ALTER TABLE settings ADD COLUMN IF NOT EXISTS free_trial_days INTEGER NOT NULL DEFAULT 90;

CREATE TABLE IF NOT EXISTS app_devices (
    id SERIAL PRIMARY KEY,
    device_id VARCHAR(100) NOT NULL UNIQUE,
    platform VARCHAR(20) NOT NULL DEFAULT '',
    -- The account last signed in on the device; NULL while it has only been a guest.
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    installed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
