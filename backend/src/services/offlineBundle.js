/**
 * Everything public the mobile app shows, in one package, so the app can keep
 * it on the phone and work with no internet. The same function builds the copy
 * shipped inside the app (scripts/build-offline-content.js) and answers
 * GET /api/offline/bundle, so the two cannot drift apart.
 */
const crypto = require("crypto");
const { query } = require("../config/db");
const { withScripts } = require("../utils/contentLanguages");
const { CONTENT_SELECT } = require("../controllers/libraryPublic.controller");

const rows = async (sql, params) => (await query(sql, params)).rows;

async function buildBundle() {
    const categories = await rows(
        `SELECT c.id, c.name, c.description, c.icon, c.image_url, c.translations,
                (SELECT count(*)::int FROM sacred_library sl
                  WHERE sl.category_id = c.id AND sl.status = 'published') AS content_count
           FROM categories c WHERE c.status = 'active' ORDER BY c.name ASC`,
    );
    const subcategories = await rows(
        `SELECT s.id, s.category_id, s.name, s.description, s.icon, s.image_url, s.translations,
                c.name AS category_name, c.translations AS category_translations
           FROM subcategories s JOIN categories c ON c.id = s.category_id
          WHERE s.status = 'active' AND c.status = 'active' ORDER BY s.name ASC`,
    );
    const contents = (await rows(`${CONTENT_SELECT} ORDER BY sl.title ASC`)).map((row) => ({
        ...row,
        translations: withScripts(row),
    }));
    const helps = await rows("SELECT id, title, content, translations, created_at FROM helps ORDER BY id DESC");

    const titles = new Map(
        contents.map((c) => [
            c.id,
            {
                id: c.id,
                title: c.title,
                translations: Object.fromEntries(
                    Object.entries(c.translations || {}).map(([l, v]) => [l, { title: v.title }]),
                ),
            },
        ]),
    );
    const guides = (
        await rows(
            `SELECT id, title, deity, summary, duration_minutes, materials, steps, bhajans, translations,
                    weekday, tithi, nakshatra, tamil_month, tamil_day, to_char(on_date, 'YYYY-MM-DD') AS on_date
               FROM pooja_guides WHERE status = 'active' ORDER BY title`,
        )
    ).map((guide) => ({ ...guide, bhajans: guide.bhajans.map((id) => titles.get(id)).filter(Boolean) }));

    const festivals = await rows(
        `SELECT id, to_char(festival_date, 'YYYY-MM-DD') AS date, name, translations, notes
           FROM panchangam_festivals WHERE festival_date >= CURRENT_DATE - 31 ORDER BY festival_date, name`,
    );
    const [row = {}] = await rows("SELECT app_name, playstore_link, app_store_link FROM settings WHERE id = 1");
    const settings = {
        app_name: row.app_name || "Japam108",
        playstore_link: row.playstore_link || "",
        app_store_link: row.app_store_link || "",
    };

    const body = { categories, subcategories, contents, helps, guides, festivals, settings };
    const version = crypto.createHash("sha1").update(JSON.stringify(body)).digest("hex");
    return { version, generatedAt: new Date().toISOString(), ...body };
}

// Every phone asks on opening, so the package is rebuilt at most this often.
const KEEP_MS = 5 * 60 * 1000;
let kept = null;

async function currentBundle() {
    if (!kept || Date.now() - kept.at > KEEP_MS) {
        kept = { at: Date.now(), bundle: await buildBundle() };
    }
    return kept.bundle;
}

module.exports = { buildBundle, currentBundle };
