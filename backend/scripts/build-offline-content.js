/**
 * Writes the content shipped inside the mobile app:
 *   mobile/src/assets/offline/content.json   the public content
 *   mobile/src/assets/offline/images/        its pictures
 *   mobile/src/assets/offline/images.ts      the list the app loads them by
 *   mobile/src/assets/offline/panchangam.json  names and cities for the Panchangam
 *
 *   npm run build:offline                          from this machine's database
 *   npm run build:offline -- --url https://host/japam108   from a deployed server
 *
 * Run it before building a release. When building from the database, pictures
 * missing from uploads/ are taken from --images-url https://host/japam108.
 */
require("dotenv").config();
const fs = require("fs");
const path = require("path");

const OUT = path.join(__dirname, "../../mobile/src/assets/offline");
const IMAGES = path.join(OUT, "images");

const urlAt = process.argv.indexOf("--url");
const origin = urlAt > -1 ? process.argv[urlAt + 1].replace(/\/$/, "") : null;
const imagesAt = process.argv.indexOf("--images-url");
const imagesOrigin = imagesAt > -1 ? process.argv[imagesAt + 1].replace(/\/$/, "") : origin;

async function fetchBundle() {
    if (!origin) return require("../src/services/offlineBundle").buildBundle();
    const response = await fetch(`${origin}/api/offline/bundle`);
    if (!response.ok) throw new Error(`${origin} answered ${response.status}`);
    return (await response.json()).bundle;
}

async function readImage(imagePath) {
    if (!origin) {
        const { UPLOAD_DIR } = require("../src/config/uploads");
        const file = path.join(UPLOAD_DIR, path.basename(imagePath));
        if (fs.existsSync(file)) return fs.readFileSync(file);
    }
    if (!imagesOrigin) return null;
    const response = await fetch(`${imagesOrigin}${imagePath}`);
    return response.ok ? Buffer.from(await response.arrayBuffer()) : null;
}

/** The Panchangam's names, and the best-known city of every time zone. */
function panchangamData() {
    const { NAMES, DEFAULT_PLACE } = require("../src/services/panchangam");
    const { cityForTimeZone } = require("../src/services/places");
    const cities = {};
    for (const [, , , , tz] of require("../seeders/data/cities.json")) {
        if (cities[tz]) continue;
        const { name, country, lat, lon } = cityForTimeZone(tz);
        cities[tz] = { name, country, lat, lon };
    }
    return { names: NAMES, defaultPlace: DEFAULT_PLACE, cities };
}

async function main() {
    const bundle = await fetchBundle();
    fs.rmSync(IMAGES, { recursive: true, force: true });
    fs.mkdirSync(IMAGES, { recursive: true });

    const paths = new Set(
        [
            ...bundle.categories.map((c) => c.image_url),
            ...bundle.subcategories.map((s) => s.image_url),
            ...bundle.contents.map((c) => c.category_image_url),
        ].filter((p) => p && !/^https?:/i.test(p)),
    );
    const lines = [];
    let bytes = 0;
    for (const imagePath of [...paths].sort()) {
        const data = await readImage(imagePath);
        if (!data) {
            console.warn(`Picture not found, left to be downloaded: ${imagePath}`);
            continue;
        }
        const name = path.basename(imagePath);
        fs.writeFileSync(path.join(IMAGES, name), data);
        bytes += data.length;
        lines.push(`  '${imagePath}': require('./images/${name}'),`);
    }

    fs.writeFileSync(
        path.join(OUT, "images.ts"),
        `// Written by backend/scripts/build-offline-content.js. Do not edit.\nexport const BUNDLED_IMAGES: Record<string, number> = {\n${lines.join("\n")}\n};\n`,
    );
    const json = JSON.stringify(bundle);
    fs.writeFileSync(path.join(OUT, "content.json"), json);
    fs.writeFileSync(path.join(OUT, "panchangam.json"), JSON.stringify(panchangamData()));

    const mb = (n) => `${(n / 1048576).toFixed(1)} MB`;
    console.log(
        `${bundle.contents.length} readings, ${bundle.guides.length} guides, ${bundle.helps.length} help pages (${mb(json.length)}); ${lines.length} pictures (${mb(bytes)}).`,
    );
    process.exit(0);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
