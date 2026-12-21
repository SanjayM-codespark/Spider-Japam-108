const { toSouthernScripts } = require("../../seeders/lib/transliterate");

/** The languages a reading can be shown in. */
const LANGUAGES = ["en", "ta", "hi", "ml", "te"];

const FIELDS = ["title", "content", "meaning", "deity", "short_description", "source"];

// Written apart from the reading, usually in English whatever language it is in,
// so a reading needs these translated into its own language too.
const APART_FIELDS = ["deity", "short_description", "source"];

/**
 * What an admin submitted as `translations`, cut down to the known languages and
 * fields. Blank fields and empty languages are dropped, and so is what the row's
 * own columns already hold in the main language.
 */
const cleanTranslations = (value, mainLanguage, names = FIELDS) => {
    const result = {};
    for (const language of LANGUAGES) {
        const entry = value?.[language];
        if (!entry || typeof entry !== "object") continue;
        const wanted = language !== mainLanguage ? names
            : language === "en" ? []
                : names.filter((field) => APART_FIELDS.includes(field));
        const fields = {};
        for (const field of wanted) {
            const text = typeof entry[field] === "string" ? entry[field].trim() : "";
            if (text) fields[field] = text;
        }
        if (Object.keys(fields).length) result[language] = fields;
    }
    return result;
};

/**
 * A reading's translations with Malayalam and Telugu filled in where an admin
 * has not typed them: the same words in those scripts, taken from the Tamil
 * text or else the Hindi. Worked out when read, so it follows every edit.
 * `fields` says which of title and content to fill.
 */
const withScripts = (row, fields = ["title", "content"]) => {
    const translations = { ...(row.translations || {}) };
    for (const field of fields) {
        const own = (language) => (row.language === language ? row[field] : translations[language]?.[field]);
        const source = row.language === "ta" ? { tamil: row[field] }
            : own("hi") ? { devanagari: own("hi") }
                : own("ta") ? { tamil: own("ta") } : null;
        if (!source) continue;
        const made = toSouthernScripts(source);
        for (const language of ["ml", "te"]) {
            if (row.language !== language && !translations[language]?.[field] && made[language]) {
                translations[language] = { ...translations[language], [field]: made[language] };
            }
        }
    }
    return translations;
};

module.exports = { LANGUAGES, cleanTranslations, withScripts };
