const fs = require("fs");
const path = require("path");

require("dotenv").config({path: path.join(__dirname, "..", ".env")});

const {pool, query} = require("../src/config/db");

const SEEDERS_DIR = path.join(__dirname, "..", "seeders");

const ensureTable = async () => {
    await query(`
        CREATE TABLE IF NOT EXISTS schema_seeds (
            filename TEXT PRIMARY KEY,
            applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    `);
};

const runSeeders = async () => {
    await ensureTable();

    const files = fs.readdirSync(SEEDERS_DIR)
        .filter(name => name.endsWith(".js"))
        .sort();

    for (const filename of files) {
        const existing = await query(
            "SELECT 1 FROM schema_seeds WHERE filename = $1",
            [filename],
        );
        if (existing.rowCount > 0) {
            continue;
        }

        const seed = require(path.join(SEEDERS_DIR, filename));
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            const result = await seed({query: (text, params) => client.query(text, params)});
            // A seeder returns false when it is still waiting for something.
            if (result === false) {
                await client.query("ROLLBACK");
                continue;
            }
            await client.query(
                "INSERT INTO schema_seeds (filename) VALUES ($1)",
                [filename],
            );
            await client.query("COMMIT");
            console.log(`[seed] applied ${filename}`);
        } catch (err) {
            await client.query("ROLLBACK");
            throw err;
        } finally {
            client.release();
        }
    }
};

module.exports = {runSeeders};

if (require.main === module) {
    runSeeders()
        .then(() => console.log("[seed] done"))
        .catch(err => {
            console.error("[seed] failed:", err.message);
            process.exitCode = 1;
        })
        .finally(() => pool.end());
}
