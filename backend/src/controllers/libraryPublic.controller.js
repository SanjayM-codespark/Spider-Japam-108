const { query } = require("../config/db");
const { withScripts } = require("../utils/contentLanguages");
const { currentSeasons, sortBySeason, rank } = require("../services/seasons");

/**
 * Public, unauthenticated read-only endpoints for the mobile app's Sacred
 * Library.
 *
 * This router is deliberately separate from sacredLibrary.routes.js: that one
 * sits behind the admin JWT guard, and mounting it here would expose the write
 * endpoints as well. Only the reads a phone needs live in this file.
 *
 * Everything here is filtered to published content inside active categories.
 * A draft or an inactive category is admin-only bookkeeping and must never
 * reach a phone, so a draft that is later published appears on its own without
 * the app needing an update.
 */

const CONTENT_SELECT = `
    SELECT sl.id,
           sl.title,
           sl.category_id,
           c.name AS category_name,
           c.icon AS category_icon,
           c.image_url AS category_image_url,
           sl.subcategory_id,
           sc.name AS subcategory_name,
           sl.deity,
           sl.short_description,
           sl.content,
           sl.meaning,
           sl.source,
           sl.bead_count,
           sl.is_default,
           sl.language,
           sl.translations,
           c.translations AS category_translations,
           sc.translations AS subcategory_translations
    FROM sacred_library sl
    JOIN categories c ON c.id = sl.category_id
    LEFT JOIN subcategories sc ON sc.id = sl.subcategory_id
    WHERE sl.status = 'published'
      AND c.status = 'active'
`;

/**
 * Escapes the LIKE wildcards in a user supplied search term, so a query of
 * "100%" matches a literal percent sign instead of everything.
 */
const escapeLike = (value) => value.replace(/[\\%_]/g, (char) => `\\${char}`);

const isPositiveInt = (value) => /^\d+$/.test(String(value));

// What a list shows of a reading. The full text of every language would make a
// list many times larger.
const LIST_FIELDS = ["title", "deity", "short_description"];

/** A reading as a list carries it. */
const listEntry = ({ translations, ...row }) => {
    const shown = {};
    for (const [language, entry] of Object.entries(withScripts({ ...row, translations }, ["title"]))) {
        shown[language] = Object.fromEntries(
            LIST_FIELDS.filter((field) => entry[field]).map((field) => [field, entry[field]]),
        );
    }
    return { ...row, translations: shown };
};

/**
 * GET /api/library
 *
 * One call for the library landing screen: the category tiles plus the reading
 * of the day, so the screen does not need a second round trip to render.
 */
const getLibrary = async (req, res) => {
    try {
        const categoriesResult = await query(
            `SELECT c.id, c.name, c.description, c.icon, c.image_url, c.translations,
                    (SELECT count(*)::int
                     FROM sacred_library sl
                     WHERE sl.category_id = c.id AND sl.status = 'published') AS content_count
             FROM categories c
             WHERE c.status = 'active'
             ORDER BY c.name ASC`,
        );

        // The reading of the day rotates once per day and stays put for the
        // whole day. Days since the epoch is used rather than a formatted date
        // so the choice never depends on the server's timezone.
        const dayIndex = Math.floor(Date.now() / 86400000);
        const totalResult = await query(
            `SELECT count(*)::int AS total
             FROM sacred_library sl
             JOIN categories c ON c.id = sl.category_id
             WHERE sl.status = 'published' AND c.status = 'active'`,
        );
        const total = totalResult.rows[0].total;

        let daily = null;
        if (total > 0) {
            const dailyResult = await query(
                `${CONTENT_SELECT} ORDER BY sl.id ASC LIMIT 1 OFFSET $1`,
                [dayIndex % total],
            );
            daily = dailyResult.rows[0] ? listEntry(dailyResult.rows[0]) : null;
        }

        // In a festival season the categories with the most readings for it come first.
        const seasons = currentSeasons();
        let categories = categoriesResult.rows;
        if (seasons.length) {
            const hits = await query(
                `SELECT sl.category_id, sc.name AS subcategory, sl.deity, sl.title
                 FROM sacred_library sl
                 LEFT JOIN subcategories sc ON sc.id = sl.subcategory_id
                 WHERE sl.status = 'published'`,
            );
            const count = new Map();
            for (const row of hits.rows) {
                if (rank(seasons, row.subcategory, row.deity, row.title) !== null) {
                    count.set(row.category_id, (count.get(row.category_id) || 0) + 1);
                }
            }
            categories = [...categories].sort((a, b) => (count.get(b.id) || 0) - (count.get(a.id) || 0));
        }

        return res.json({
            success: true,
            categories,
            season: seasons[0]?.name || null,
            daily,
        });
    } catch (err) {
        console.error("getLibrary error:", err.message);
        return res.status(500).json({ success: false, message: "Could not load the sacred library." });
    }
};

/**
 * GET /api/library/contents?category_id=1&q=mantra
 *
 * Backs both the category list and the search box on the landing screen. The
 * category and the search term are both optional; with neither, this returns
 * every published entry, which is what the landing search wants.
 *
 * The term is matched case insensitively against the title, deity, short
 * description, mantra text, meaning and source, so anything readable on the app
 * is findable by it.
 */
const listContents = async (req, res) => {
    const { category_id: categoryId, subcategory_id: subcategoryId, q } = req.query;
    const search = typeof q === "string" ? q.trim() : "";

    if (categoryId !== undefined && !isPositiveInt(categoryId)) {
        return res.status(400).json({ success: false, message: "category_id must be a number." });
    }

    if (subcategoryId !== undefined && !isPositiveInt(subcategoryId)) {
        return res.status(400).json({ success: false, message: "subcategory_id must be a number." });
    }

    try {
        const params = [];
        const conditions = [];

        if (categoryId !== undefined) {
            params.push(Number(categoryId));
            conditions.push(`sl.category_id = $${params.length}`);
        }

        if (subcategoryId !== undefined) {
            params.push(Number(subcategoryId));
            conditions.push(`sl.subcategory_id = $${params.length}`);
        }

        if (search) {
            params.push(`%${escapeLike(search)}%`);
            const p = `$${params.length}`;
            // Every field the app shows on a content card or detail screen is
            // searchable. Searching only the title meant a reader could see a
            // line on the detail screen, type a word from it, and be told
            // nothing matched.
            conditions.push(
                `(sl.title ILIKE ${p} ESCAPE '\\' OR sl.deity ILIKE ${p} ESCAPE '\\' OR sl.short_description ILIKE ${p} ESCAPE '\\' OR sl.content ILIKE ${p} ESCAPE '\\' OR sl.meaning ILIKE ${p} ESCAPE '\\' OR sl.source ILIKE ${p} ESCAPE '\\' OR sl.translations::text ILIKE ${p} ESCAPE '\\')`,
            );
        }

        const where = conditions.length ? ` AND ${conditions.join(" AND ")}` : "";
        const result = await query(
            `${CONTENT_SELECT}${where} ORDER BY sl.title ASC`,
            params,
        );

        // Without a search, readings for the festival season come first.
        const rows = search ? result.rows : sortBySeason(result.rows, currentSeasons(), (r) => [r.subcategory_name, r.deity, r.title]);
        return res.json({ success: true, contents: rows.map(listEntry) });
    } catch (err) {
        console.error("listContents error:", err.message);
        return res.status(500).json({ success: false, message: "Could not load the content list." });
    }
};

/**
 * GET /api/library/contents/:id
 *
 * One entry for the detail screen. A draft, an entry in an inactive category,
 * or an id that does not exist all return the same 404, so the response cannot
 * be used to probe for content that is not public.
 */
const getContent = async (req, res) => {
    const { id } = req.params;

    if (!isPositiveInt(id)) {
        return res.status(404).json({ success: false, message: "Content not found." });
    }

    try {
        const result = await query(`${CONTENT_SELECT} AND sl.id = $1`, [Number(id)]);

        if (!result.rows.length) {
            return res.status(404).json({ success: false, message: "Content not found." });
        }

        const row = result.rows[0];
        return res.json({ success: true, content: { ...row, translations: withScripts(row) } });
    } catch (err) {
        console.error("getContent error:", err.message);
        return res.status(500).json({ success: false, message: "Could not load this content item." });
    }
};

/**
 * GET /api/library/subcategories?category_id=1
 *
 * The active subcategories of one active category, for the app's second level
 * of browsing. category_id is required: a subcategory only means something in
 * the context of its category, and listing every subcategory would mix them.
 */
const listSubcategories = async (req, res) => {
    const { category_id: categoryId } = req.query;

    if (!isPositiveInt(categoryId)) {
        return res.status(400).json({ success: false, message: "category_id must be a number." });
    }

    try {
        const result = await query(
            `SELECT s.id, s.category_id, s.name, s.description, s.icon, s.image_url, s.translations,
                    c.name AS category_name, c.translations AS category_translations
             FROM subcategories s
             JOIN categories c ON c.id = s.category_id
             WHERE s.category_id = $1
               AND s.status = 'active'
               AND c.status = 'active'
             ORDER BY s.name ASC`,
            [Number(categoryId)],
        );

        const subcategories = sortBySeason(result.rows, currentSeasons(), (r) => [r.name]);
        return res.json({ success: true, subcategories });
    } catch (err) {
        console.error("listSubcategories error:", err.message);
        return res.status(500).json({ success: false, message: "Could not load the subcategories." });
    }
};

/**
 * POST /api/library/contents/:id/view
 *
 * Notes that the signed in user opened a published reading. The first time adds
 * their one view; opening it again only raises their repeat count.
 */
const recordView = async (req, res) => {
    const { id } = req.params;

    if (!isPositiveInt(id)) {
        return res.status(404).json({ success: false, message: "Content not found." });
    }

    try {
        // Selected from the published readings and existing users, so a draft
        // or a deleted account records nothing.
        const result = await query(
            `INSERT INTO content_views (content_id, user_id)
             SELECT published.id, u.id
             FROM (${CONTENT_SELECT} AND sl.id = $1) AS published, users u
             WHERE u.id = $2
             ON CONFLICT (content_id, user_id)
             DO UPDATE SET views = content_views.views + 1, last_viewed_at = NOW()`,
            [Number(id), req.user.id],
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ success: false, message: "Content not found." });
        }

        return res.json({ success: true });
    } catch (err) {
        console.error("recordView error:", err.message);
        return res.status(500).json({ success: false, message: "Could not record the view." });
    }
};

module.exports = { CONTENT_SELECT, getLibrary, listContents, getContent, listSubcategories, recordView };
