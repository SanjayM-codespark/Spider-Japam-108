const catalogue = require("../data/sacred-library");

/**
 * Inserts the Sacred Library catalogue: categories, then subcategories, then
 * content. Safe to run any number of times:
 *
 * - categories are matched on `name` (UNIQUE), subcategories on
 *   (`category_id`, `name`) and content on `title` (UNIQUE);
 * - every insert is ON CONFLICT DO NOTHING, so a record that already exists,
 *   including one an admin created or edited, is left exactly as it is;
 * - nothing is ever updated or deleted.
 *
 * `db.query(text, params)` may be a pool or a transaction client. `data` is a
 * list of categories shaped like the default catalogue.
 */
const seedSacredLibrary = async (db, data = catalogue) => {
    const stats = {
        categories: {created: 0, existing: 0},
        subcategories: {created: 0, existing: 0},
        content: {created: 0, existing: 0},
    };

    for (const category of data) {
        const insertedCategory = await db.query(
            `INSERT INTO categories (name, description, status)
             VALUES ($1, $2, 'active')
             ON CONFLICT (name) DO NOTHING
             RETURNING id`,
            [category.name, category.description],
        );
        stats.categories[insertedCategory.rowCount ? "created" : "existing"] += 1;

        const categoryId = insertedCategory.rowCount
            ? insertedCategory.rows[0].id
            : (await db.query("SELECT id FROM categories WHERE name = $1", [category.name])).rows[0].id;

        for (const subcategory of category.subcategories) {
            const insertedSub = await db.query(
                `INSERT INTO subcategories (category_id, name, description, status)
                 VALUES ($1, $2, $3, 'active')
                 ON CONFLICT (category_id, name) DO NOTHING
                 RETURNING id`,
                [categoryId, subcategory.name, subcategory.description],
            );
            stats.subcategories[insertedSub.rowCount ? "created" : "existing"] += 1;

            const subcategoryId = insertedSub.rowCount
                ? insertedSub.rows[0].id
                : (await db.query(
                    "SELECT id FROM subcategories WHERE category_id = $1 AND name = $2",
                    [categoryId, subcategory.name],
                )).rows[0].id;

            for (const entry of subcategory.items) {
                const insertedContent = await db.query(
                    `INSERT INTO sacred_library
                        (title, category_id, subcategory_id, deity, short_description,
                         content, meaning, source, status)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'published')
                     ON CONFLICT (title) DO NOTHING`,
                    [
                        entry.title,
                        categoryId,
                        subcategoryId,
                        entry.deity,
                        entry.short_description,
                        entry.content.trim(),
                        entry.meaning.trim(),
                        entry.source,
                    ],
                );
                stats.content[insertedContent.rowCount ? "created" : "existing"] += 1;
            }
        }
    }

    return stats;
};

module.exports = {seedSacredLibrary, catalogue};
