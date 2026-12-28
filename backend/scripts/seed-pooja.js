// Loads the standard pooja guides from seeders/data/pooja-guides.json:
//     npm run seed:pooja             (Active: shown in the app on their days)
//     npm run seed:pooja -- --draft  (Draft: review in the admin page first)
// Additive and idempotent: a guide whose title exists is left alone.
const path = require("path");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const { pool } = require("../src/config/db");
const { guides } = require("../seeders/data/pooja-guides.json");

const run = async () => {
    const status = process.argv.includes("--draft") ? "draft" : "active";
    const library = (
        await pool.query(
            `SELECT sl.id, sl.title FROM sacred_library sl JOIN categories c ON c.id = sl.category_id
              WHERE c.name = 'Bhajans' AND sl.status = 'published'`,
        )
    ).rows;
    const byTitle = new Map(library.map((b) => [b.title.toLowerCase(), b.id]));

    let created = 0;
    let existing = 0;
    for (const g of guides) {
        const w = g.when;
        const result = await pool.query(
            `INSERT INTO pooja_guides (title, deity, summary, duration_minutes, materials, steps, bhajans,
                 weekday, tithi, nakshatra, tamil_month, tamil_day, translations, status)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
             ON CONFLICT (title) DO NOTHING`,
            [
                g.title, g.deity, g.summary, g.duration_minutes, JSON.stringify(g.materials), JSON.stringify(g.steps),
                // Bhajans this database does not have (or has not published) are left out.
                JSON.stringify(g.bhajans.map((t) => byTitle.get(t.toLowerCase())).filter(Boolean)),
                w.weekday, w.tithi, w.nakshatra, w.tamil_month, w.tamil_day, JSON.stringify(g.translations), status,
            ],
        );
        if (result.rowCount) created += 1;
        else existing += 1;
    }
    console.log(`[seed:pooja] done (new guides saved as ${status}): ${created} created, ${existing} already present`);
};

run()
    .catch((err) => {
        console.error("[seed:pooja] failed:", err.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
