/**
 * Makes a picture for a new subcategory in the same style as the bundled ones
 * in assets/subcategories: a photo recoloured red-gold inside a gold frame.
 *
 * The photo comes from Wikimedia Commons. Only public domain and CC0 files are
 * used, because these need no credit line.
 */
const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");
const jpeg = require("jpeg-js");
const { UPLOAD_DIR, toStoredPath } = require("../config/uploads");

const SIZE = 550;
const API_URL = "https://commons.wikimedia.org/w/api.php";
const USER_AGENT = "DevotionalLibraryAdmin/1.0";
const TIMEOUT_MS = 20000;
const MAX_DOWNLOAD = 8 * 1024 * 1024;
const FREE_LICENCE = /^(cc0|public domain|pd\b|pd-)/i;
const PHOTO_HOSTS = /^https:\/\/(upload|thumb)\.wikimedia\.org\//;
// A loose search also finds namesakes, so a photo must mention one of these.
const DEVOTIONAL =
    /hindu|temple|vishnu|shiva|murugan|ganesh|krishna|rama|devi|goddess|deity|murti|alvar|nayanar|saint|india|tamil|nepal|lotus|deepam/i;
const ARTWORK = /statue|sculpture|idol|murti|painting|icon|saint|relief|bronze/i;

// Colour for each brightness level, sampled from the bundled pictures.
const PALETTE = [
    [0, 45, 2, 3], [20, 65, 1, 4], [40, 105, 13, 10], [60, 133, 31, 21], [80, 169, 47, 23],
    [100, 191, 68, 28], [120, 206, 94, 34], [140, 220, 119, 42], [160, 233, 145, 50],
    [180, 242, 172, 65], [200, 251, 198, 82], [220, 254, 225, 110], [240, 254, 241, 183],
    [255, 255, 245, 200],
];

const request = (url) =>
    fetch(url, {
        headers: { "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });

/** Public domain or CC0 photos matching a search, best match first. */
async function searchPhotos(term) {
    const params = new URLSearchParams({
        action: "query",
        format: "json",
        generator: "search",
        gsrsearch: `${term} filetype:bitmap`,
        gsrnamespace: "6",
        gsrlimit: "30",
        prop: "imageinfo",
        iiprop: "url|mime|size|extmetadata",
        iiurlwidth: "960",
    });
    const response = await request(`${API_URL}?${params}`);
    if (!response.ok) throw new Error(`Wikimedia search failed (HTTP ${response.status})`);
    const data = await response.json();

    // The first word of the term is the subject, e.g. "Andal" in "Andal statue".
    const subject = term.split(/\s+/)[0].replace(/[^\p{L}\p{N}]/gu, "");
    if (!subject) return [];
    const named = new RegExp(`(^|[^\\p{L}])${subject}($|[^\\p{L}])`, "iu");
    const about = (info) =>
        [
            info.title,
            info.extmetadata?.ImageDescription?.value,
            info.extmetadata?.Categories?.value,
        ].join(" ");

    return Object.values(data.query?.pages || {})
        .sort((a, b) => a.index - b.index)
        .map((page) => ({ ...page.imageinfo?.[0], title: page.title }))
        .filter((info) => {
            const shape = info.width / info.height;
            return (
                info.mime === "image/jpeg" &&
                info.width >= 500 &&
                info.height >= 500 &&
                shape > 0.45 &&
                shape < 1.7 &&
                FREE_LICENCE.test(info.extmetadata?.LicenseShortName?.value || "") &&
                PHOTO_HOSTS.test(info.thumburl || "") &&
                named.test(about(info)) &&
                DEVOTIONAL.test(about(info))
            );
        })
        // Figures of the deity before photos of buildings and the like.
        .sort((a, b) => ARTWORK.test(b.title) - ARTWORK.test(a.title));
}

async function downloadPhoto(url) {
    const response = await request(url);
    if (!response.ok) throw new Error(`Photo download failed (HTTP ${response.status})`);
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length > MAX_DOWNLOAD) throw new Error("Photo is too large");
    return jpeg.decode(buffer, { useTArray: true, maxMemoryUsageInMB: 256 });
}

/** Centre-crops to a square and shrinks to SIZE, returning brightness values. */
function toGraySquare({ data, width, height }) {
    const side = Math.min(width, height);
    const left = Math.floor((width - side) * 0.5);
    // Above centre, where faces usually are; higher still for tall pictures.
    const top = Math.floor((height - side) * (height > width * 1.5 ? 0.2 : 0.35));
    const step = side / SIZE;
    const gray = new Float32Array(SIZE * SIZE);

    for (let y = 0; y < SIZE; y++) {
        const y0 = Math.floor(top + y * step);
        const y1 = Math.max(y0 + 1, Math.floor(top + (y + 1) * step));
        for (let x = 0; x < SIZE; x++) {
            const x0 = Math.floor(left + x * step);
            const x1 = Math.max(x0 + 1, Math.floor(left + (x + 1) * step));
            let sum = 0;
            for (let sy = y0; sy < y1; sy++) {
                for (let sx = x0; sx < x1; sx++) {
                    const i = (sy * width + sx) * 4;
                    sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
                }
            }
            gray[y * SIZE + x] = sum / ((y1 - y0) * (x1 - x0));
        }
    }
    return gray;
}

/** Fast soft blur: a running average across, then down, twice. */
function blur(values, radius) {
    let source = values;
    for (let pass = 0; pass < 2; pass++) {
        for (const [stride, line] of [[1, SIZE], [SIZE, 1]]) {
            const out = new Float32Array(source.length);
            for (let n = 0; n < SIZE; n++) {
                const start = n * line;
                const at = (k) => source[start + Math.min(SIZE - 1, Math.max(0, k)) * stride];
                let sum = 0;
                for (let k = -radius; k <= radius; k++) sum += at(k);
                for (let k = 0; k < SIZE; k++) {
                    out[start + k * stride] = sum / (2 * radius + 1);
                    sum += at(k + radius + 1) - at(k - radius);
                }
            }
            source = out;
        }
    }
    return source;
}

/** Contrast, glow, light rays and darkened edges, as in the bundled pictures. */
function relight(gray) {
    const sorted = Float32Array.from(gray).sort();
    const low = sorted[Math.floor(sorted.length * 0.01)];
    const high = sorted[Math.floor(sorted.length * 0.99)];
    const range = Math.max(1, high - low);

    const toned = gray.map((v) => 255 * Math.min(1, Math.max(0, (v - low) / range)) ** 1.5);
    const glow = blur(toned.map((v) => Math.min(255, Math.max(0, v - 120) * 2)), 10);
    const screen = (a, b) => 255 - ((255 - a) * (255 - b)) / 255;

    return toned.map((v, i) => {
        const x = i % SIZE;
        const y = Math.floor(i / SIZE);
        const dx = x - SIZE / 2;
        const dy = y - SIZE * 0.4;

        let light = screen(v, glow[i] * 0.35);
        // 24 faint rays from behind the subject.
        const ray = Math.max(0, Math.cos(Math.atan2(dy, dx) * 24));
        light = screen(light, 22 * ray ** 4 * Math.min(1, Math.hypot(dx, dy) / 120));
        // Darker towards the corners.
        const edge = Math.hypot((x - SIZE / 2) / 380, (y - SIZE * 0.47) / 390);
        const fade = Math.min(1, Math.max(0, (edge - 0.55) / 0.5));
        light *= 1 - 0.55 * fade;

        return 22 + light * 0.82;
    });
}

function colourFor(level) {
    const next = PALETTE.findIndex(([at]) => at >= level);
    if (next <= 0) return PALETTE[0].slice(1);
    const [a, ...from] = PALETTE[next - 1];
    const [b, ...to] = PALETTE[next];
    const t = (level - a) / (b - a);
    return from.map((c, i) => c + (to[i] - c) * t);
}

/** The gold frame with a red jewel in each corner. */
function drawFrame(pixels) {
    const paint = (x, y, colour, cover) => {
        if (cover <= 0) return;
        const i = (y * SIZE + x) * 4;
        for (let c = 0; c < 3; c++) {
            pixels[i + c] += (colour[c] - pixels[i + c]) * Math.min(1, cover);
        }
    };
    // Distance from a point to the edge of a rounded rectangle; negative inside.
    const distance = (x, y, inset, radius) => {
        const half = SIZE / 2 - inset - radius;
        const qx = Math.abs(x + 0.5 - SIZE / 2) - half;
        const qy = Math.abs(y + 0.5 - SIZE / 2) - half;
        return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
    };
    const lines = [
        // inset, corner radius, thickness, colour
        [7, 18, 7, [66, 8, 0]],
        [8, 17, 5, [255, 213, 125]],
        [18, 13, 2, [255, 230, 182]],
        [26, 10, 1, [190, 116, 79]],
    ];
    const corners = [18.5, SIZE - 18.5];

    for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {
            for (const [inset, radius, thickness, colour] of lines) {
                const d = distance(x, y, inset, radius);
                paint(x, y, colour, Math.min(0.5 - d, d + thickness + 0.5));
            }
            for (const cx of corners) {
                for (const cy of corners) {
                    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
                    paint(x, y, [66, 8, 0], 7.5 - d);
                    paint(x, y, [255, 213, 125], 6.5 - d);
                    paint(x, y, [190, 20, 5], 3.5 - d);
                }
            }
        }
    }
}

/** Turns a decoded photo into the finished JPEG. */
function stylise(photo) {
    const levels = relight(toGraySquare(photo));
    const pixels = Buffer.alloc(SIZE * SIZE * 4, 255);
    levels.forEach((level, i) => {
        const [r, g, b] = colourFor(level);
        pixels[i * 4] = r;
        pixels[i * 4 + 1] = g;
        pixels[i * 4 + 2] = b;
    });
    drawFrame(pixels);
    return jpeg.encode({ data: pixels, width: SIZE, height: SIZE }, 88).data;
}

/**
 * Gives a subcategory a picture if it has none. Tries each search term until
 * one finds a usable photo.
 *
 * Returns { image_url, photo_page }, or null when nothing suitable was found.
 */
async function addSubcategoryImage(query, subcategoryId, terms) {
    const current = await query("SELECT image_url FROM subcategories WHERE id = $1", [subcategoryId]);
    if (current.rowCount === 0 || current.rows[0].image_url) return null;

    for (const term of terms.map((t) => String(t || "").trim()).filter(Boolean)) {
        const [photo] = await searchPhotos(term);
        if (!photo) continue;

        const filename = `${crypto.randomUUID()}.jpg`;
        await fs.mkdir(UPLOAD_DIR, { recursive: true });
        await fs.writeFile(path.join(UPLOAD_DIR, filename), stylise(await downloadPhoto(photo.thumburl)));

        const imageUrl = toStoredPath(filename);
        await query("UPDATE subcategories SET image_url = $1, updated_at = NOW() WHERE id = $2", [
            imageUrl,
            subcategoryId,
        ]);
        return { image_url: imageUrl, photo_page: photo.descriptionurl };
    }
    return null;
}

module.exports = { addSubcategoryImage, stylise };
