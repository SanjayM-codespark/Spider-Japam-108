/**
 * Fills in the Tamil, Hindi, Malayalam and Telugu of the category and
 * subcategory names and of the help pages. Only rows with no translation yet
 * are written, so nothing typed by an admin is lost.
 */
const names = require("./data/translations/names");
const helps = require("./data/translations/helps");

const LANGUAGES = ["ta", "hi", "ml", "te"];

module.exports = async ({ query }) => {
    let count = 0;
    const fill = async (table, column, key, translations) => {
        const result = await query(
            `UPDATE ${table} SET translations = $1 WHERE ${column} = $2 AND translations = '{}'::jsonb`,
            [JSON.stringify(translations), key],
        );
        count += result.rowCount;
    };

    for (const table of ["categories", "subcategories"]) {
        for (const [name, values] of Object.entries(names[table])) {
            const translations = Object.fromEntries(LANGUAGES.map((l, i) => [l, { name: values[i] }]));
            await fill(table, "name", name, translations);
        }
    }
    for (const [title, translations] of Object.entries(helps)) {
        await fill("helps", "title", title, translations);
    }

    console.log(`[seed] translations: ${count} rows`);
};
