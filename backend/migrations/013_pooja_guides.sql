-- Step-by-step guides for a house pooja or bhajan session, shown in the app on
-- the days they are done. A guide is shown on a day when every "when" column
-- that is set matches that day's Panchangam (at least one is always set):
--   weekday     0 = Sunday .. 6 = Saturday
--   tithi       1..30: 1-15 Shukla paksha (15 Pournami), 16-30 Krishna (30 Amavasya)
--   nakshatra   0..26, Ashwini .. Revati
--   tamil_month 0..11, Chithirai .. Panguni;  tamil_day 1..32
--   on_date     one calendar date
-- materials: ["lamp", ...]; steps: [{"title": "", "detail": ""}];
-- bhajans: ids of sacred_library entries to sing;
-- translations: {"ta": {"title", "summary", "materials": [], "steps": []}}.
CREATE TABLE IF NOT EXISTS pooja_guides (
    id SERIAL PRIMARY KEY,
    title VARCHAR(160) NOT NULL UNIQUE,
    deity VARCHAR(120) NOT NULL DEFAULT '',
    summary TEXT NOT NULL DEFAULT '',
    duration_minutes INTEGER,
    materials JSONB NOT NULL DEFAULT '[]'::jsonb,
    steps JSONB NOT NULL DEFAULT '[]'::jsonb,
    bhajans JSONB NOT NULL DEFAULT '[]'::jsonb,
    weekday SMALLINT,
    tithi SMALLINT,
    nakshatra SMALLINT,
    tamil_month SMALLINT,
    tamil_day SMALLINT,
    on_date DATE,
    translations JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(10) NOT NULL DEFAULT 'draft',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
