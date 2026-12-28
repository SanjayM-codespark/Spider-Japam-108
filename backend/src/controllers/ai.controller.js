const { query } = require("../config/db");
const { generateEntry, AiError } = require("../services/aiContent");
const { addSubcategoryImage } = require("../services/subcategoryImage");
const { detectLanguage, toOtherScripts, toSouthernScripts } = require("../../seeders/lib/transliterate");

const MAX_PROMPT = 2000;

const clean = (value, max) => {
    const text = typeof value === "string" ? value.trim() : "";
    return max ? text.slice(0, max).trim() : text;
};

/** The categories and subcategories as text, for the model to choose from. */
async function readCatalogue() {
    const result = await query(
        `SELECT c.name AS category,
                COALESCE(string_agg(s.name, '; ' ORDER BY s.name), '') AS subcategories
         FROM categories c
         LEFT JOIN subcategories s ON s.category_id = c.id
         GROUP BY c.id
         ORDER BY c.name`
    );
    return (
        result.rows.map((r) => `- ${r.category}: ${r.subcategories || "(none yet)"}`).join("\n") ||
        "(none yet)"
    );
}

/**
 * Reduces a title or text to its letters and numbers, so spacing, punctuation,
 * case and a leading "Sri" do not hide a repeat.
 */
const fingerprint = (text) =>
    String(text || "")
        .normalize("NFC")
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}]/gu, "")
        .replace(/^(ஸ்ரீ|ஶ்ரீ|श्री|shri|sri|shree|sree)/, "");

// How much of the opening has to match for two texts to count as the same.
const OPENING = 120;

/** The title of an entry with the same title or the same opening text, if any. */
function findExisting(library, title, content) {
    const wantedTitle = fingerprint(title);
    const opening = fingerprint(content).slice(0, OPENING);

    const match = library.find(
        (row) =>
            fingerprint(row.title) === wantedTitle ||
            (opening.length === OPENING && fingerprint(row.content).startsWith(opening))
    );
    return match?.title;
}

const alreadyAdded = (res, title) =>
    res.status(409).json({
        success: false,
        message: `This content is already added: "${title}".`,
    });

/** Finds a category by name, ignoring case, or creates it. */
async function findOrCreateCategory(name) {
    const find = () =>
        query("SELECT id, name FROM categories WHERE lower(trim(name)) = lower($1)", [name]);

    const found = await find();
    if (found.rowCount > 0) return { ...found.rows[0], created: false };

    const inserted = await query(
        `INSERT INTO categories (name) VALUES ($1)
         ON CONFLICT (name) DO NOTHING RETURNING id, name`,
        [name]
    );
    if (inserted.rowCount > 0) return { ...inserted.rows[0], created: true };
    return { ...(await find()).rows[0], created: false };
}

/** The same, for a subcategory inside one category. */
async function findOrCreateSubcategory(categoryId, name) {
    const find = () =>
        query(
            "SELECT id, name FROM subcategories WHERE category_id = $1 AND lower(trim(name)) = lower($2)",
            [categoryId, name]
        );

    const found = await find();
    if (found.rowCount > 0) return { ...found.rows[0], created: false };

    const inserted = await query(
        `INSERT INTO subcategories (category_id, name) VALUES ($1, $2)
         ON CONFLICT (category_id, name) DO NOTHING RETURNING id, name`,
        [categoryId, name]
    );
    if (inserted.rowCount > 0) return { ...inserted.rows[0], created: true };
    return { ...(await find()).rows[0], created: false };
}

/**
 * The language the generated text is written in, and for Tamil or Hindi the
 * same words in the other scripts, Malayalam and Telugu included. English is left alone: converting
 * sounds only works for sacred text, not for English sentences.
 */
function languageVersions(title, content, categoryName) {
    const language = detectLanguage(content || title);
    const translations = {};
    if (language !== "en") {
        const options = { sanskrit: categoryName !== "Bhajans" };
        const titles = toOtherScripts(title, language, options);
        const contents = toOtherScripts(content, language, options);
        for (const other of Object.keys(titles)) {
            translations[other] = { title: titles[other], content: contents[other] };
        }
        // Malayalam and Telugu too, so the form shows them as added like the rest.
        const southern = (text, others) =>
            toSouthernScripts(language === "ta" ? { tamil: text } : { devanagari: language === "hi" ? text : others.hi });
        const southernTitle = southern(title, titles);
        const southernContent = southern(content, contents);
        for (const other of ["ml", "te"]) {
            translations[other] = { title: southernTitle[other], content: southernContent[other] };
        }
    }
    return { language, translations };
}

/**
 * POST /api/admin/ai/generate-content
 *
 * Returns the fields for the Add Content form. The entry itself is not saved:
 * the admin reads it and presses Save. Only a missing category or subcategory
 * is created here, so the form can select it.
 */
async function generateContent(req, res) {
    const prompt = clean(req.body?.prompt);

    if (!prompt) {
        return res.status(400).json({ success: false, message: "Enter a prompt first." });
    }
    if (prompt.length > MAX_PROMPT) {
        return res.status(400).json({
            success: false,
            message: `Keep the prompt under ${MAX_PROMPT} characters.`,
        });
    }

    try {
        const settings = await query("SELECT deepseek_api_key FROM settings WHERE id = 1");
        const apiKey = clean(settings.rows[0]?.deepseek_api_key);
        if (!apiKey) {
            return res.status(400).json({
                success: false,
                message: "Add the DeepSeek API key in Settings > General Settings first.",
            });
        }

        const library = (await query("SELECT title, content FROM sacred_library ORDER BY title")).rows;

        const { entry, sources, exists } = await generateEntry({
            apiKey,
            prompt,
            catalogue: await readCatalogue(),
            titles: library.map((row) => row.title).join("\n") || "(none yet)",
        });

        if (exists) {
            const known = findExisting(library, exists, "");
            if (!known) {
                throw new AiError("DeepSeek's reply could not be read. Try again.");
            }
            return alreadyAdded(res, known);
        }

        // Column limits: names 120 characters, titles 160.
        const categoryName = clean(entry.category, 120);
        const subcategoryName = clean(entry.subcategory, 120);
        const title = clean(entry.title, 160);
        const content = clean(entry.content);

        if (!categoryName || !subcategoryName || !title || !content) {
            throw new AiError("DeepSeek's reply was missing parts of the entry. Try again.");
        }

        // Checked before anything is created, so a repeat changes nothing.
        const repeat = findExisting(library, title, content);
        if (repeat) {
            return alreadyAdded(res, repeat);
        }

        const category = await findOrCreateCategory(categoryName);
        const subcategory = await findOrCreateSubcategory(category.id, subcategoryName);

        // A missing picture is not worth losing the generated text over.
        let image = null;
        try {
            image = await addSubcategoryImage(query, subcategory.id, [
                clean(entry.image_search, 100),
                `${clean(entry.deity, 80)} statue`,
                "Hindu temple sculpture",
            ]);
        } catch (err) {
            console.error("Subcategory picture error:", err.message);
        }

        return res.json({
            success: true,
            image,
            category,
            subcategory,
            content: {
                title,
                deity: clean(entry.deity),
                short_description: clean(entry.short_description),
                content,
                meaning: clean(entry.meaning),
                source: clean(entry.source),
                ...languageVersions(title, content, category.name),
            },
            sources,
        });
    } catch (err) {
        if (err instanceof AiError) {
            return res.status(err.status).json({ success: false, message: err.message });
        }
        console.error("Generate content error:", err);
        return res.status(500).json({ success: false, message: "Failed to generate content." });
    }
}

module.exports = { generateContent };
