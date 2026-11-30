const {query} = require("./db");
const {migrateAppConfig} = require("../services/appConfig");
const {runMigrations} = require("../../scripts/migrate");
const {runSeeders} = require("../../scripts/seed");

const backfillPremiumDates = async () => {
    const result = await query(
        `UPDATE users
         SET premium_start = COALESCE(premium_start, created_at),
             premium_end = COALESCE(premium_end, created_at + INTERVAL '1 year')
         WHERE premium = true AND (premium_start IS NULL OR premium_end IS NULL)`,
    );

    if (result.rowCount > 0) {
        console.log(`[db] backfilled premium dates for ${result.rowCount} user(s)`);
    }
};

async function initDb() {
    await runMigrations();
    await runSeeders();
    await migrateAppConfig();
    await backfillPremiumDates();
    console.log("Database ready: migrations applied, seeders checked.");
}

module.exports = initDb;
