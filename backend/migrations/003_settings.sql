CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    app_name VARCHAR(120) NOT NULL DEFAULT 'Japam108',
    playstore_link TEXT DEFAULT '',
    app_store_link TEXT DEFAULT '',
    razorpay_live_key TEXT DEFAULT '',
    razorpay_live_secret TEXT DEFAULT '',
    razorpay_test_key TEXT DEFAULT '',
    razorpay_test_secret TEXT DEFAULT '',
    razorpay_mode TEXT DEFAULT 'test',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE settings ADD COLUMN IF NOT EXISTS razorpay_live_key TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS razorpay_live_secret TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS razorpay_test_key TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS razorpay_test_secret TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS razorpay_mode TEXT DEFAULT 'test';
ALTER TABLE settings DROP COLUMN IF EXISTS admob_android_key;
ALTER TABLE settings DROP COLUMN IF EXISTS admob_ios_key;

ALTER TABLE settings ADD COLUMN IF NOT EXISTS smtp_host TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS smtp_port TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS smtp_user TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS smtp_pass TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS smtp_from TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS dev_app_url TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS dev_deep_link_scheme TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS dev_jwt_expires_in TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS prod_app_url TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS prod_deep_link_scheme TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS prod_jwt_expires_in TEXT DEFAULT '';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS jwt_secret TEXT DEFAULT '';
