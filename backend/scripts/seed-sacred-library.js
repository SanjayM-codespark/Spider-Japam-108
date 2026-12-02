// Dedicated command to load the Sacred Library catalogue:
//     npm run seed:sacred-library
// Additive and idempotent: it only inserts what is missing, inside a single
// transaction, and never updates, deletes or truncates anything.
const path = require("path");

require("dotenv").config({path: path.join(__dirname, "..", ".env")});

const {pool} = require("../src/config/db");
const {seedSacredLibrary} = require("../seeders/lib/sacredLibrary");

const run = async () => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const stats = await seedSacredLibrary({query: (text, params) => client.query(text, params)});
        await client.query("COMMIT");

        console.log("[seed:sacred-library] done");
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
        console.error("[seed:sacred-library] failed, nothing was saved:", err.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
