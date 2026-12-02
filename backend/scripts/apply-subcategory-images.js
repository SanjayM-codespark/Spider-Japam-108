// Attaches the images in backend/assets/subcategories to subcategories:
//     npm run apply:subcategory-images            (only subcategories with no image)
//     npm run apply:subcategory-images -- --force (also replace existing images)
//
// Each <slug>.jpg is copied into backend/uploads (the folder served as /uploads)
// and the subcategory's image_url is set to /uploads/<file>. Subcategories are
// matched by a slug made from their name, e.g. "Children's Slokas" ->
// childrens-slokas. Nothing is deleted.
const fs = require("fs");
const path = require("path");

require("dotenv").config({path: path.join(__dirname, "..", ".env")});

const {pool} = require("../src/config/db");
const {UPLOAD_DIR} = require("../src/config/uploads");

const ASSET_DIR = path.join(__dirname, "..", "assets", "subcategories");
const force = process.argv.includes("--force");

const slugify = (name) => name
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const run = async () => {
    fs.mkdirSync(UPLOAD_DIR, {recursive: true});
    const {rows} = await pool.query("SELECT id, name, image_url FROM subcategories");

    let set = 0;
    let skipped = 0;
    const unmatched = [];

    for (const row of rows) {
        const slug = slugify(row.name);
        const source = path.join(ASSET_DIR, `${slug}.jpg`);
        if (!fs.existsSync(source)) {
            unmatched.push(row.name);
            continue;
        }
        if (row.image_url && !force) {
            skipped += 1;
            continue;
        }

        const file = `sub-${slug}.jpg`;
        fs.copyFileSync(source, path.join(UPLOAD_DIR, file));
        await pool.query(
            "UPDATE subcategories SET image_url = $1, updated_at = NOW() WHERE id = $2",
            [`/uploads/${file}`, row.id],
        );
        set += 1;
    }

    console.log(`[subcategory-images] ${set} set, ${skipped} already had an image (use --force to replace)`);
    if (unmatched.length) {
        console.log(`  no asset image for: ${unmatched.join(", ")}`);
    }
};

run()
    .catch((err) => {
        console.error("[subcategory-images] failed:", err.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
