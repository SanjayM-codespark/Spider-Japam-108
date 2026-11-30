CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    description TEXT DEFAULT '',
    icon VARCHAR(60) DEFAULT '',
    image_url TEXT DEFAULT '',
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE categories ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'active';
ALTER TABLE categories ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';
ALTER TABLE categories ADD COLUMN IF NOT EXISTS icon VARCHAR(60) DEFAULT '';
ALTER TABLE categories ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT '';

CREATE TABLE IF NOT EXISTS subcategories (
    id SERIAL PRIMARY KEY,
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    name VARCHAR(120) NOT NULL,
    description TEXT DEFAULT '',
    icon VARCHAR(60) DEFAULT '',
    image_url TEXT DEFAULT '',
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (category_id, name)
);

CREATE INDEX IF NOT EXISTS subcategories_category_idx ON subcategories (category_id);

CREATE TABLE IF NOT EXISTS sacred_library (
    id SERIAL PRIMARY KEY,
    title VARCHAR(160) NOT NULL UNIQUE,
    category_id INTEGER REFERENCES categories(id) ON DELETE RESTRICT,
    deity TEXT DEFAULT '',
    short_description TEXT DEFAULT '',
    content TEXT DEFAULT '',
    meaning TEXT DEFAULT '',
    source TEXT DEFAULT '',
    status VARCHAR(20) NOT NULL DEFAULT 'draft',
    bead_count INTEGER NOT NULL DEFAULT 108,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE sacred_library ADD COLUMN IF NOT EXISTS meaning TEXT DEFAULT '';
ALTER TABLE sacred_library ADD COLUMN IF NOT EXISTS deity TEXT DEFAULT '';
ALTER TABLE sacred_library ADD COLUMN IF NOT EXISTS short_description TEXT DEFAULT '';
ALTER TABLE sacred_library ADD COLUMN IF NOT EXISTS content TEXT DEFAULT '';
ALTER TABLE sacred_library ADD COLUMN IF NOT EXISTS source TEXT DEFAULT '';
ALTER TABLE sacred_library ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'draft';
ALTER TABLE sacred_library ADD COLUMN IF NOT EXISTS bead_count INTEGER NOT NULL DEFAULT 108;
ALTER TABLE sacred_library ADD COLUMN IF NOT EXISTS is_default BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE sacred_library
    ADD COLUMN IF NOT EXISTS category_id INTEGER REFERENCES categories(id) ON DELETE RESTRICT;
ALTER TABLE sacred_library
    ADD COLUMN IF NOT EXISTS subcategory_id INTEGER REFERENCES subcategories(id) ON DELETE RESTRICT;
