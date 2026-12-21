-- Set when the admin asks for this device to be reminded; cleared once the app
-- has been told.
ALTER TABLE app_devices ADD COLUMN IF NOT EXISTS remind_requested_at TIMESTAMPTZ;
