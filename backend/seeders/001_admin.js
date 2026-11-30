const bcrypt = require("bcryptjs");

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@japam108.com";
const ADMIN_FULL_NAME = process.env.ADMIN_FULL_NAME || "Admin";

module.exports = async ({query}) => {
    const existing = await query("SELECT 1 FROM admins LIMIT 1");
    if (existing.rowCount > 0) {
        return;
    }

    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await query(
        `INSERT INTO admins (username, password_hash, email, full_name, role)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (username) DO NOTHING`,
        [ADMIN_USERNAME, passwordHash, ADMIN_EMAIL, ADMIN_FULL_NAME, "admin"],
    );
    console.log(`[seed] admin "${ADMIN_USERNAME}" created`);
};
