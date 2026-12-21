-- Names and help pages in the app's other languages. The English stays in the
-- row's own columns; `translations` holds the rest, as
-- {"ta": {"name": "..."}} or {"ta": {"title": "...", "content": "..."}}.
ALTER TABLE categories ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE subcategories ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE helps ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb;
