-- A reading can be shown in English, Tamil or Hindi.
--
-- title, content and meaning stay as they are and are the main text; `language`
-- says which language that is. `translations` holds the other two, as
-- {"hi": {"title": "...", "content": "...", "meaning": "..."}}.
ALTER TABLE sacred_library ADD COLUMN IF NOT EXISTS language VARCHAR(2) NOT NULL DEFAULT 'en';
ALTER TABLE sacred_library ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb;
