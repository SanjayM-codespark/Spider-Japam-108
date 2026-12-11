-- Push notifications sent from the admin panel, kept as a history. The target
-- columns say which library page a tap opens; all empty just opens the app.
CREATE TABLE IF NOT EXISTS push_notifications (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    body VARCHAR(500) NOT NULL,
    image_url TEXT NOT NULL DEFAULT '',
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    subcategory_id INTEGER REFERENCES subcategories(id) ON DELETE SET NULL,
    content_id INTEGER REFERENCES sacred_library(id) ON DELETE SET NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'sent',
    error TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
