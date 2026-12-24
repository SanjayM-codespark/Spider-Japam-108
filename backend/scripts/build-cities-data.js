// Builds backend/seeders/data/cities.json from GeoNames (https://www.geonames.org/,
// CC BY 4.0), the list the Panchangam uses to name the user's nearest city and
// to find its time zone:
//     npm run build:cities
//
// Run once on a computer and commit the JSON; the server only reads that file.
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const URL = "https://download.geonames.org/export/dump/cities15000.zip";
const OUT = path.join(__dirname, "..", "seeders", "data", "cities.json");

/** The text of the first file in a zip, read from its central directory. */
const unzipFirstFile = (zip) => {
    const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
    if (end < 0) throw new Error("Not a zip file");
    const entry = zip.readUInt32LE(end + 16); // start of the central directory
    const method = zip.readUInt16LE(entry + 10);
    const size = zip.readUInt32LE(entry + 20);
    const local = zip.readUInt32LE(entry + 42);
    const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
    const data = zip.subarray(start, start + size);
    return method === 0 ? data : zlib.inflateRawSync(data);
};

const main = async () => {
    const res = await fetch(URL, {headers: {"User-Agent": "japam108-build"}});
    if (!res.ok) throw new Error(`Download failed (HTTP ${res.status})`);
    const lines = unzipFirstFile(Buffer.from(await res.arrayBuffer())).toString("utf8").split("\n").filter(Boolean);
    const rows = lines
        .map((line) => line.split("\t"))
        .map((f) => ({
            // GeoNames' name, in English letters; the plain ASCII spelling if that is empty.
            name: f[1] || f[2],
            country: f[8],
            lat: Number(f[4]),
            lon: Number(f[5]),
            tz: f[17],
            population: Number(f[14]) || 0,
        }))
        .filter((r) => r.name && r.tz && Number.isFinite(r.lat) && Number.isFinite(r.lon))
        // Biggest first, so a time zone's first row is its best-known city.
        .sort((a, b) => b.population - a.population)
        .map((r) => [r.name, r.country, Math.round(r.lat * 1e4) / 1e4, Math.round(r.lon * 1e4) / 1e4, r.tz]);

    fs.mkdirSync(path.dirname(OUT), {recursive: true});
    fs.writeFileSync(OUT, JSON.stringify(rows));
    console.log(`wrote ${rows.length} cities to ${path.relative(process.cwd(), OUT)} (${(fs.statSync(OUT).size / 1e6).toFixed(1)} MB)`);
};

main().catch((err) => {
    console.error("build:cities failed:", err.message);
    process.exitCode = 1;
});
