/**
 * Fills in each reading's deity, short description, meaning and source in the app's
 * languages. A translation is matched to the text it was made from, so a
 * reading whose text has since changed is left alone, and nothing already
 * there is overwritten.
 */
const crypto = require("crypto");
const data = require("./data/translations/notes");

const hash = (text) => crypto.createHash("sha1").update(text).digest("hex").slice(0, 12);

module.exports = async ({ query }) => {
    const { rows } = await query(
        "SELECT id, language, deity, short_description, meaning, source, translations FROM sacred_library",
    );
    let count = 0;

    for (const row of rows) {
        const translations = { ...(row.translations || {}) };
        let changed = false;
        const meaning = (row.meaning || "").trim();
        const notes = {
            deity: data.deity[(row.deity || "").trim()],
            short_description: data.short_description[(row.short_description || "").trim()],
            meaning: meaning ? data.meaning[hash(meaning)] : null,
            source: data.source[(row.source || "").trim()],
        };

        for (const [field, values] of Object.entries(notes)) {
            for (const [language, text] of Object.entries(values || {})) {
                // The row's own meaning column is already in its language.
                if (field === "meaning" && language === row.language) continue;
                if (translations[language]?.[field]) continue;
                translations[language] = { ...translations[language], [field]: text };
                changed = true;
            }
        }

        if (changed) {
            await query("UPDATE sacred_library SET translations = $1 WHERE id = $2", [
                JSON.stringify(translations),
                row.id,
            ]);
            count += 1;
        }
    }

    console.log(`[seed] reading notes: ${count} readings`);
};
