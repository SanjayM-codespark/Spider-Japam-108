// Attaches the images in backend/assets/subcategories to subcategories:
//     npm run apply:subcategory-images            (only subcategories with no image)
//     npm run apply:subcategory-images -- --force (also replace existing images)
//
// Each <slug>.jpg is copied into backend/uploads (the folder served as /uploads)
// and the subcategory's image_url is set to /uploads/<file>. Subcategories are
// matched by a slug made from their name, e.g. "Children's Slokas" ->
// childrens-slokas. Nothing is deleted.
const path = require("path");

require("dotenv").config({path: path.join(__dirname, "..", ".env")});

const {pool} = require("../src/config/db");
const {applySubcategoryImages} = require("../seeders/lib/subcategoryImages");

const force = process.argv.includes("--force");

const run = async () => {
    const {set, skipped, unmatched} = await applySubcategoryImages(pool, {force});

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
