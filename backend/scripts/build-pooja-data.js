// Writes the standard pooja guides (seeders/lib/poojaPresets.js) with DeepSeek
// into seeders/data/pooja-guides.json, in English, Tamil, Hindi, Telugu and
// Malayalam. Run on a developer machine, then review the file and commit it:
//     npm run build:pooja
// Resumable: guides already in the file are kept, so it can be run again after
// an error or after adding a preset. The key is read from Settings in the database.
const fs = require("fs");
const path = require("path");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const { pool } = require("../src/config/db");
const { generateGuide } = require("../src/services/aiPooja");
const { OBSERVANCES } = require("../seeders/lib/poojaPresets");

const FILE = path.join(__dirname, "..", "seeders", "data", "pooja-guides.json");
const COLUMNS = ["weekday", "tithi", "nakshatra", "tamil_month", "tamil_day"];

const run = async () => {
    const key = (await pool.query("SELECT deepseek_api_key FROM settings WHERE id = 1")).rows[0]?.deepseek_api_key;
    if (!key) throw new Error("No DeepSeek API key in Settings.");
    const library = (
        await pool.query(
            `SELECT sl.title FROM sacred_library sl JOIN categories c ON c.id = sl.category_id
              WHERE c.name = 'Bhajans' AND sl.status = 'published' ORDER BY sl.title`,
        )
    ).rows.map((r) => r.title);

    const data = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : { guides: [] };
    const have = new Set(data.guides.map((g) => g.title));

    for (const observance of OBSERVANCES) {
        if (have.has(observance.title)) continue;
        try {
            const { guide, translations } = await generateGuide({
                apiKey: key,
                prompt: observance.ask,
                bhajanTitles: library.join("\n"),
            });
            const titles = new Set(library.map((t) => t.toLowerCase()));
            data.guides.push({
                title: observance.title,
                deity: guide.deity,
                summary: guide.summary,
                duration_minutes: guide.duration_minutes,
                materials: guide.materials,
                steps: guide.steps,
                // Titles, not ids: ids differ from one database to the next.
                bhajans: guide.bhajans.filter((t) => titles.has(t.toLowerCase())),
                when: Object.fromEntries(COLUMNS.map((c) => [c, observance.when[c] ?? null])),
                translations,
            });
            fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
            console.log(`[pooja] ${data.guides.length}/${OBSERVANCES.length} ${observance.title} (${Object.keys(translations).length} languages)`);
        } catch (err) {
            console.error(`[pooja] "${observance.title}" failed: ${err.message}`);
        }
    }
    const missing = OBSERVANCES.filter((o) => !data.guides.some((g) => g.title === o.title));
    console.log(missing.length ? `Still missing: ${missing.map((o) => o.title).join("; ")}` : "All guides written.");
};

run()
    .catch((err) => {
        console.error("[pooja] failed:", err.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
