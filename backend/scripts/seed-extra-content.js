// Adds hand-supplied entries from seeders/data/extra-content.json, in the same
// shape as bhajans.json (English plus ta/hi/te/ml versions of every field):
//     npm run seed:extra               (saved as drafts, to review first)
//     npm run seed:extra -- --publish  (saved as published)
// Additive and idempotent, like seed:bhajans: an entry already in the library
// (same title or same opening words, in any language) is skipped.
const path = require("path");

require("dotenv").config({path: path.join(__dirname, "..", ".env")});

const {pool} = require("../src/config/db");
const {seedBhajans} = require("../seeders/lib/bhajans");
const extra = require("../seeders/data/extra-content.json");

const run = async () => {
    const status = process.argv.includes("--publish") ? "published" : "draft";
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const stats = await seedBhajans(
            {query: (text, params) => client.query(text, params)},
            {status, items: extra.items, subcategoryNames: {}},
        );
        await client.query("COMMIT");
        console.log(`[seed:extra] done (new entries saved as ${status})`);
        for (const [kind, {created, existing}] of Object.entries(stats)) {
            console.log(`  ${kind}: ${created} created, ${existing} already present`);
        }
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

run()
    .catch((err) => {
        console.error("[seed:extra] failed, nothing was saved:", err.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
