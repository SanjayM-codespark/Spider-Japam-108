// Loads the bhajans and shlokas from ayyappasamaaj.org, in English, Tamil,
// Hindi, Telugu and Malayalam:
//     npm run seed:bhajans               (saved as drafts, to review first)
//     npm run seed:bhajans -- --publish  (saved as published)
// Additive and idempotent: only what is missing is inserted, inside one
// transaction, and nothing is updated, deleted or truncated.
const path = require("path");

require("dotenv").config({path: path.join(__dirname, "..", ".env")});

const {pool} = require("../src/config/db");
const {seedBhajans} = require("../seeders/lib/bhajans");

const run = async () => {
    const status = process.argv.includes("--publish") ? "published" : "draft";
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const stats = await seedBhajans({query: (text, params) => client.query(text, params)}, {status});
        await client.query("COMMIT");

        console.log(`[seed:bhajans] done (new entries saved as ${status})`);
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
        console.error("[seed:bhajans] failed, nothing was saved:", err.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
