/** The languages a reading can be shown in. */
const LANGUAGES = ["en", "ta", "hi"];

const FIELDS = ["title", "content", "meaning"];

/**
 * What an admin submitted as `translations`, cut down to the known languages and
 * fields. Blank fields and empty languages are dropped, and so is the main
 * language, whose text is in the row's own columns.
 */
const cleanTranslations = (value, mainLanguage) => {
    const result = {};
    for (const language of LANGUAGES) {
        const entry = language === mainLanguage ? null : value?.[language];
        if (!entry || typeof entry !== "object") continue;
        const fields = {};
        for (const field of FIELDS) {
            const text = typeof entry[field] === "string" ? entry[field].trim() : "";
            if (text) fields[field] = text;
        }
        if (Object.keys(fields).length) result[language] = fields;
    }
    return result;
};

module.exports = { LANGUAGES, cleanTranslations };
