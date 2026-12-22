const data = require("../data/bhajans.json");

/** Letters and digits only, so spacing, case and punctuation do not hide a repeat. */
const fingerprint = (text) =>
    String(text || "")
        .normalize("NFC")
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}]/gu, "")
        .replace(/^(ஸ்ரீ|ஶ்ரீ|श्री|shri|sri|shree|sree)/, "");

const OPENING = 120;

/**
 * Inserts the bhajans and shlokas collected from ayyappasamaaj.org, each with
 * its English, Tamil, Hindi, Telugu and Malayalam versions (see
 * scripts/build-bhajans-data.js). Safe to run any number of times:
 *
 * - an entry is skipped if the library already has the same title, or the same
 *   opening words in any language, so nothing is added twice and nothing an
 *   admin created or edited is touched;
 * - missing categories and subcategories are created (with their names in the
 *   other languages); existing ones are reused;
 * - nothing is updated or deleted.
 *
 * `status` is what new entries are saved as: "draft" (default, review them in
 * Manage Content first) or "published".
 */
const seedBhajans = async (db, {status = "draft", items = data.items, subcategoryNames = data.subcategoryNames} = {}) => {
    const stats = {
        categories: {created: 0, existing: 0},
        subcategories: {created: 0, existing: 0},
        content: {created: 0, existing: 0},
    };

    // What the library already holds, to spot repeats.
    const known = new Set();
    const remember = (title, content) => {
        known.add(`t:${fingerprint(title)}`);
        const opening = fingerprint(content).slice(0, OPENING);
        if (opening.length === OPENING) known.add(`o:${opening}`);
    };
    const library = await db.query("SELECT title, content, translations FROM sacred_library");
    for (const row of library.rows) {
        remember(row.title, row.content);
        for (const version of Object.values(row.translations || {})) remember(version.title, version.content);
    }
    const isKnown = (title, content) =>
        known.has(`t:${fingerprint(title)}`) || known.has(`o:${fingerprint(content).slice(0, OPENING)}`);

    const categoryIds = new Map();
    const subcategoryIds = new Map();

    const categoryId = async (name) => {
        if (categoryIds.has(name)) return categoryIds.get(name);
        const inserted = await db.query(
            `INSERT INTO categories (name, status) VALUES ($1, 'active')
             ON CONFLICT (name) DO NOTHING RETURNING id`,
            [name],
        );
        stats.categories[inserted.rowCount ? "created" : "existing"] += 1;
        const id = inserted.rowCount
            ? inserted.rows[0].id
            : (await db.query("SELECT id FROM categories WHERE name = $1", [name])).rows[0].id;
        categoryIds.set(name, id);
        return id;
    };

    const subcategoryId = async (catId, name) => {
        const key = `${catId}/${name}`;
        if (subcategoryIds.has(key)) return subcategoryIds.get(key);
        const names = subcategoryNames[name] || {};
        const translations = Object.fromEntries(Object.entries(names).map(([l, n]) => [l, {name: n}]));
        const inserted = await db.query(
            `INSERT INTO subcategories (category_id, name, status, translations)
             VALUES ($1, $2, 'active', $3)
             ON CONFLICT (category_id, name) DO NOTHING RETURNING id`,
            [catId, name, JSON.stringify(translations)],
        );
        stats.subcategories[inserted.rowCount ? "created" : "existing"] += 1;
        const id = inserted.rowCount
            ? inserted.rows[0].id
            : (await db.query("SELECT id FROM subcategories WHERE category_id = $1 AND name = $2", [catId, name])).rows[0].id;
        subcategoryIds.set(key, id);
        return id;
    };

    for (const item of items) {
        if (isKnown(item.title, item.content)) {
            stats.content.existing += 1;
            continue;
        }
        const catId = await categoryId(item.category);
        const subId = await subcategoryId(catId, item.subcategory);

        const inserted = await db.query(
            `INSERT INTO sacred_library
                (title, category_id, subcategory_id, deity, short_description, content, meaning, source,
                 status, language, translations)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'en', $10)
             ON CONFLICT (title) DO NOTHING`,
            [
                item.title,
                catId,
                subId,
                item.deity,
                item.short_description,
                item.content,
                item.meaning,
                item.source,
                status,
                JSON.stringify(item.translations),
            ],
        );
        if (inserted.rowCount) remember(item.title, item.content);
        stats.content[inserted.rowCount ? "created" : "existing"] += 1;
    }

    return stats;
};

module.exports = {seedBhajans};
