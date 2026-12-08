const fs = require("fs");
const path = require("path");
const {UPLOAD_DIR} = require("../../src/config/uploads");

const ASSET_DIR = path.join(__dirname, "..", "..", "assets", "subcategories");

const slugify = (name) => name
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/**
 * Attaches the images in backend/assets/subcategories to subcategories: each
 * <slug>.jpg is copied into backend/uploads and the row's image_url is set to
 * /uploads/<file>. A subcategory that already has an image keeps it unless
 * `force` is set. `names` limits the work to those subcategories.
 */
const applySubcategoryImages = async (db, {force = false, names} = {}) => {
    fs.mkdirSync(UPLOAD_DIR, {recursive: true});
    const {rows} = await db.query("SELECT id, name, image_url FROM subcategories");

    const stats = {set: 0, skipped: 0, unmatched: []};

    for (const row of rows) {
        if (names && !names.includes(row.name)) {
            continue;
        }
        const slug = slugify(row.name);
        const source = path.join(ASSET_DIR, `${slug}.jpg`);
        if (!fs.existsSync(source)) {
            stats.unmatched.push(row.name);
            continue;
        }
        if (row.image_url && !force) {
            stats.skipped += 1;
            continue;
        }

        const file = `sub-${slug}.jpg`;
        fs.copyFileSync(source, path.join(UPLOAD_DIR, file));
        await db.query(
            "UPDATE subcategories SET image_url = $1, updated_at = NOW() WHERE id = $2",
            [`/uploads/${file}`, row.id],
        );
        stats.set += 1;
    }

    return stats;
};

module.exports = {applySubcategoryImages};
