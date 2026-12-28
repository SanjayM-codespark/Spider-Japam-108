-- Festivals and special days an admin adds to the Panchangam. The daily
-- Panchangam itself is calculated, not stored. `translations` holds the name in
-- the app's other languages, as {"ta": {"name": "..."}}.
CREATE TABLE IF NOT EXISTS panchangam_festivals (
    id SERIAL PRIMARY KEY,
    festival_date DATE NOT NULL,
    name VARCHAR(160) NOT NULL,
    translations JSONB NOT NULL DEFAULT '{}'::jsonb,
    notes TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS panchangam_festivals_date ON panchangam_festivals (festival_date);
