const { query } = require("../config/db");
const { generateGuide, LANGUAGES } = require("../services/aiPooja");
const { AiError } = require("../services/aiContent");

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Column, smallest and largest value of each "when" field.
const WHEN_FIELDS = {
    weekday: [0, 6],
    tithi: [1, 30],
    nakshatra: [0, 26],
    tamil_month: [0, 11],
    tamil_day: [1, 32],
};

const intOrNull = (value, min, max) => {
    if (value === null || value === undefined || value === "") return null;
    const n = Number(value);
    return Number.isInteger(n) && n >= min && n <= max ? n : undefined; // undefined = invalid
};

/** The guide the admin form sent, or { error }. */
function readGuide(body) {
    const title = text(body?.title, 160);
    if (!title) return { error: "Enter the title." };

    const steps = (Array.isArray(body?.steps) ? body.steps : [])
        .map((s) => ({ title: text(s?.title, 160), detail: text(s?.detail, 2000) }))
        .filter((s) => s.title || s.detail)
        .slice(0, 30);
    if (steps.length === 0) return { error: "Add at least one step." };

    const when = {};
    for (const [column, [min, max]] of Object.entries(WHEN_FIELDS)) {
        const value = intOrNull(body?.[column], min, max);
        if (value === undefined) return { error: `Choose a valid ${column.replace("_", " ")}.` };
        when[column] = value;
    }
    const onDate = text(body?.on_date, 10);
    if (onDate && (!DATE.test(onDate) || Number.isNaN(new Date(`${onDate}T00:00:00Z`).getTime()))) {
        return { error: "Choose a valid date." };
    }
    if (when.tamil_day !== null && when.tamil_month === null) {
        return { error: "A Tamil day needs a Tamil month." };
    }

    const minutes = intOrNull(body?.duration_minutes, 1, 999);
    if (minutes === undefined) return { error: "Duration must be a number of minutes." };

    const translations = {};
    for (const language of LANGUAGES) {
        const t = body?.translations?.[language];
        if (!t || typeof t !== "object") continue;
        const entry = {
            title: text(t.title, 160),
            summary: text(t.summary, 2000),
            materials: (Array.isArray(t.materials) ? t.materials : []).map((m) => text(m, 200)),
            steps: (Array.isArray(t.steps) ? t.steps : []).map((s) => ({
                title: text(s?.title, 160),
                detail: text(s?.detail, 2000),
            })),
        };
        if (entry.title || entry.summary || entry.materials.some(Boolean) || entry.steps.some((s) => s.title || s.detail)) {
            translations[language] = entry;
        }
    }

    return {
        title,
        deity: text(body?.deity, 120),
        summary: text(body?.summary, 2000),
        duration_minutes: minutes,
        materials: (Array.isArray(body?.materials) ? body.materials : []).map((m) => text(m, 200)).filter(Boolean).slice(0, 40),
        steps,
        bhajans: [...new Set((Array.isArray(body?.bhajans) ? body.bhajans : []).map(Number).filter(Number.isInteger))].slice(0, 20),
        ...when,
        on_date: onDate || null,
        translations,
        status: body?.status === "active" ? "active" : "draft",
    };
}

const COLUMNS = `id, title, deity, summary, duration_minutes, materials, steps, bhajans,
    weekday, tithi, nakshatra, tamil_month, tamil_day, to_char(on_date, 'YYYY-MM-DD') AS on_date,
    translations, status, updated_at`;

const fail = (res, err, what) => {
    if (err.code === "23505") {
        return res.status(409).json({ success: false, message: "A guide with this title already exists." });
    }
    console.error(`${what} error:`, err);
    return res.status(500).json({ success: false, message: `Failed to ${what}.` });
};

async function list(req, res) {
    try {
        const result = await query(`SELECT ${COLUMNS} FROM pooja_guides ORDER BY title`);
        return res.json({ success: true, guides: result.rows });
    } catch (err) {
        return fail(res, err, "load the guides");
    }
}

async function get(req, res) {
    try {
        const result = await query(`SELECT ${COLUMNS} FROM pooja_guides WHERE id = $1`, [req.params.id]);
        if (result.rowCount === 0) return res.status(404).json({ success: false, message: "Guide not found." });
        return res.json({ success: true, guide: result.rows[0] });
    } catch (err) {
        return fail(res, err, "load the guide");
    }
}

const VALUES = (g) => [
    g.title, g.deity, g.summary, g.duration_minutes, JSON.stringify(g.materials), JSON.stringify(g.steps),
    JSON.stringify(g.bhajans), g.weekday, g.tithi, g.nakshatra, g.tamil_month, g.tamil_day, g.on_date,
    JSON.stringify(g.translations), g.status,
];

async function create(req, res) {
    const g = readGuide(req.body);
    if (g.error) return res.status(400).json({ success: false, message: g.error });
    try {
        const result = await query(
            `INSERT INTO pooja_guides (title, deity, summary, duration_minutes, materials, steps, bhajans,
                 weekday, tithi, nakshatra, tamil_month, tamil_day, on_date, translations, status)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING id`,
            VALUES(g),
        );
        return res.status(201).json({ success: true, message: "Guide added.", id: result.rows[0].id });
    } catch (err) {
        return fail(res, err, "add the guide");
    }
}

async function update(req, res) {
    const g = readGuide(req.body);
    if (g.error) return res.status(400).json({ success: false, message: g.error });
    try {
        const result = await query(
            `UPDATE pooja_guides SET title=$1, deity=$2, summary=$3, duration_minutes=$4, materials=$5, steps=$6,
                 bhajans=$7, weekday=$8, tithi=$9, nakshatra=$10, tamil_month=$11, tamil_day=$12, on_date=$13,
                 translations=$14, status=$15, updated_at=NOW()
              WHERE id = $16`,
            [...VALUES(g), req.params.id],
        );
        if (result.rowCount === 0) return res.status(404).json({ success: false, message: "Guide not found." });
        return res.json({ success: true, message: "Guide updated." });
    } catch (err) {
        return fail(res, err, "update the guide");
    }
}

async function remove(req, res) {
    try {
        const result = await query("DELETE FROM pooja_guides WHERE id = $1", [req.params.id]);
        if (result.rowCount === 0) return res.status(404).json({ success: false, message: "Guide not found." });
        return res.json({ success: true, message: "Guide deleted." });
    } catch (err) {
        return fail(res, err, "delete the guide");
    }
}

/** Published bhajans (category "Bhajans"), for the generator to pick from and the admin form to list. */
async function bhajanList() {
    const result = await query(
        `SELECT sl.id, sl.title FROM sacred_library sl
           JOIN categories c ON c.id = sl.category_id
          WHERE c.name = 'Bhajans' AND sl.status = 'published' ORDER BY sl.title`,
    );
    return result.rows;
}

async function bhajans(req, res) {
    try {
        return res.json({ success: true, bhajans: await bhajanList() });
    } catch (err) {
        return fail(res, err, "load the bhajans");
    }
}

const MAX_PROMPT = 500;

async function generate(req, res) {
    const prompt = text(req.body?.prompt, MAX_PROMPT + 1);
    if (!prompt) return res.status(400).json({ success: false, message: "Describe the pooja first." });
    if (prompt.length > MAX_PROMPT) {
        return res.status(400).json({ success: false, message: `Keep the prompt under ${MAX_PROMPT} characters.` });
    }
    try {
        const settings = await query("SELECT deepseek_api_key FROM settings WHERE id = 1");
        const apiKey = text(settings.rows[0]?.deepseek_api_key, 500);
        if (!apiKey) {
            return res.status(400).json({
                success: false,
                message: "Add the DeepSeek API key in Settings > General Settings first.",
            });
        }
        const library = await bhajanList();
        const { guide, translations } = await generateGuide({
            apiKey,
            prompt,
            bhajanTitles: library.map((b) => b.title).join("\n"),
        });
        // Titles back to ids; anything the model made up is dropped.
        const byTitle = new Map(library.map((b) => [b.title.toLowerCase(), b.id]));
        const ids = guide.bhajans.map((t) => byTitle.get(t.toLowerCase())).filter(Boolean);
        const when = {};
        for (const [column, [min, max]] of Object.entries(WHEN_FIELDS)) {
            const value = intOrNull(guide.when[column], min, max);
            when[column] = value === undefined ? null : value;
        }
        return res.json({
            success: true,
            guide: { ...guide, bhajans: ids, ...when, on_date: "", translations, status: "draft", when: undefined },
        });
    } catch (err) {
        if (err instanceof AiError) return res.status(err.status).json({ success: false, message: err.message });
        console.error("Generate guide error:", err);
        return res.status(500).json({ success: false, message: "Failed to generate the guide." });
    }
}

// ----------------------------------------------------------------- public

/** One active guide for the app, with its bhajans looked up. */
async function getPublic(req, res) {
    try {
        const result = await query(
            `SELECT id, title, deity, summary, duration_minutes, materials, steps, bhajans, translations
               FROM pooja_guides WHERE id = $1 AND status = 'active'`,
            [req.params.id],
        );
        if (result.rowCount === 0) return res.status(404).json({ success: false, message: "This guide is not available." });
        const guide = result.rows[0];
        const ids = guide.bhajans.filter(Number.isInteger);
        const songs = ids.length
            ? await query(
                  `SELECT id, title, deity, translations FROM sacred_library
                    WHERE id = ANY($1::int[]) AND status = 'published'`,
                  [ids],
              )
            : { rows: [] };
        const order = new Map(ids.map((id, i) => [id, i]));
        guide.bhajans = songs.rows
            .map((s) => ({
                id: s.id,
                title: s.title,
                translations: Object.fromEntries(
                    Object.entries(s.translations || {}).map(([l, v]) => [l, { title: v.title }]),
                ),
            }))
            .sort((a, b) => order.get(a.id) - order.get(b.id));
        return res.json({ success: true, guide });
    } catch (err) {
        return fail(res, err, "load the guide");
    }
}

/** Writes the missing standard guides now, a few at a time (the job also does this by itself). */
async function autoRun(req, res) {
    const result = await require("../services/poojaAuto").run();
    if (result.error && !result.created) {
        return res.status(502).json({ success: false, message: result.error });
    }
    return res.json({ success: true, created: result.created, missing: result.missing, message: result.error || undefined });
}

module.exports = { autoRun, list, get, create, update, remove, bhajans, generate, getPublic };
