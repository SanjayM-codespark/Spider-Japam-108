-- Who has opened which reading. One row for each user and reading: that row is
-- the user's one view, and `views` counts every time they opened it, so the
-- repeats are views - 1.
CREATE TABLE IF NOT EXISTS content_views (
    content_id INTEGER NOT NULL REFERENCES sacred_library(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    views INTEGER NOT NULL DEFAULT 1,
    first_viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (content_id, user_id)
);
