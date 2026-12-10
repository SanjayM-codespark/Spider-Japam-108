/**
 * Gives the existing library content its English, Tamil and Hindi versions.
 *
 * Marks the language each entry is written in, then writes its title and text
 * in the other two scripts (see lib/transliterate.js: the same words, not a
 * translation). Meanings are not converted. Entries that already have a version
 * in another language are left alone, so nothing typed by an admin is lost.
 */
const { detectLanguage, toOtherScripts } = require("./lib/transliterate");

module.exports = async ({ query }) => {
    const { rows } = await query(
        `SELECT sl.id, sl.title, sl.content, c.name AS category_name
         FROM sacred_library sl
         LEFT JOIN categories c ON c.id = sl.category_id
         WHERE sl.translations = '{}'::jsonb`,
    );

    for (const row of rows) {
        const language = detectLanguage(row.content || row.title);
        // Bhajans are mostly Hindi, which ends words differently from Sanskrit.
        const options = { sanskrit: row.category_name !== "Bhajans" };
        const titles = toOtherScripts(row.title, language, options);
        const contents = toOtherScripts(row.content, language, options);
        const translations = {};
        for (const other of Object.keys(titles)) {
            translations[other] = { title: titles[other], content: contents[other] };
        }
        await query(
            "UPDATE sacred_library SET language = $1, translations = $2 WHERE id = $3",
            [language, JSON.stringify(translations), row.id],
        );
    }

    console.log(`[seed] content languages: ${rows.length} entries`);
};
