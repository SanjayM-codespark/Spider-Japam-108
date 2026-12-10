// Gives readings their English, Tamil and Hindi versions:
//     npm run seed:languages
// The same work as seeders/009_content_languages.js, which runs once by itself
// at start-up. Run this for readings added after that. Only readings with no
// version in another language are filled, so text typed by an admin is kept.
const path = require("path");

require("dotenv").config({path: path.join(__dirname, "..", ".env")});

const {pool} = require("../src/config/db");
const seedContentLanguages = require("../seeders/009_content_languages");

const run = async () => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await seedContentLanguages({query: (text, params) => client.query(text, params)});
        await client.query("COMMIT");
        console.log("[seed:languages] done");
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

run()
    .catch((err) => {
        console.error("[seed:languages] failed, nothing was saved:", err.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
