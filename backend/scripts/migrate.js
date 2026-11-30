const fs = require("fs");
const path = require("path");

require("dotenv").config({path: path.join(__dirname, "..", ".env")});

const {pool, query} = require("../src/config/db");

const MIGRATIONS_DIR = path.join(__dirname, "..", "migrations");

const ensureTable = async () => {
    await query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            filename TEXT PRIMARY KEY,
            applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    `);
};

const runMigrations = async () => {
    await ensureTable();

    const files = fs.readdirSync(MIGRATIONS_DIR)
        .filter(name => name.endsWith(".sql"))
        .sort();

    for (const filename of files) {
        const existing = await query(
            "SELECT 1 FROM schema_migrations WHERE filename = $1",
            [filename],
        );
        if (existing.rowCount > 0) {
            continue;
        }

        const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, filename), "utf8");
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            await client.query(sql);
            await client.query(
                "INSERT INTO schema_migrations (filename) VALUES ($1)",
                [filename],
            );
            await client.query("COMMIT");
            console.log(`[migrate] applied ${filename}`);
        } catch (err) {
            await client.query("ROLLBACK");
            throw err;
        } finally {
            client.release();
        }
    }
};

module.exports = {runMigrations};

if (require.main === module) {
    runMigrations()
        .then(() => console.log("[migrate] done"))
        .catch(err => {
            console.error("[migrate] failed:", err.message);
            process.exitCode = 1;
        })
        .finally(() => pool.end());
}
