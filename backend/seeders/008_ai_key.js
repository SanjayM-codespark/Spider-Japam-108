/**
 * Loads the DeepSeek API key from backend/.env into the settings table.
 *
 * The key is a secret, so it is read from DEEPSEEK_API_KEY rather than written
 * here, where it would be published with the code. A key already saved from the
 * admin panel is left alone.
 *
 * Returns false when there is no key yet, so the seeder runs again on the next
 * start instead of being marked as done.
 */
module.exports = async ({query}) => {
    const key = (process.env.DEEPSEEK_API_KEY || "").trim();
    const current = await query("SELECT deepseek_api_key FROM settings WHERE id = 1");

    if (current.rows[0]?.deepseek_api_key) return true;
    if (!key) return false;

    await query("UPDATE settings SET deepseek_api_key = $1, updated_at = NOW() WHERE id = 1", [key]);
    return true;
};
