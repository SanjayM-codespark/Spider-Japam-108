-- DeepSeek API key used by "Generate content" on the Add Content page.
-- The key itself is entered in the admin panel, never stored in the code.
ALTER TABLE settings ADD COLUMN IF NOT EXISTS deepseek_api_key TEXT DEFAULT '';
