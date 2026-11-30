const categories = [
    ["Mantras", "Mantras for daily japa and meditation."],
    ["Stotras", "Devotional stotras and hymns."],
    ["Bhajans", "Bhajans and kirtans."],
];

const helpPages = [
    [
        "Privacy Policy",
        "<p>We respect your privacy. Account details you provide are used only to keep your japam synced across devices.</p>",
        "privacy",
    ],
    [
        "Terms & Conditions",
        "<p>Use of this app is for personal spiritual practice. Content provided in the Sacred Library is for reference.</p>",
        "terms",
    ],
    [
        "About Japam108",
        "<p>Japam108 helps you keep a daily japam practice with mantras, bead counting and progress reports.</p>",
        null,
    ],
];

module.exports = async ({query}) => {
    for (const [name, description] of categories) {
        await query(
            `INSERT INTO categories (name, description, status)
             VALUES ($1, $2, 'active')
             ON CONFLICT (name) DO NOTHING`,
            [name, description],
        );
    }

    for (const [title, content, slug] of helpPages) {
        await query(
            `INSERT INTO helps (title, content, slug)
             SELECT $1::VARCHAR(255), $2::TEXT, $3::VARCHAR(80)
             WHERE NOT EXISTS (
                 SELECT 1 FROM helps
                 WHERE title = $1::VARCHAR(255)
                    OR ($3::VARCHAR(80) IS NOT NULL AND slug = $3::VARCHAR(80))
             )`,
            [title, content, slug],
        );
    }
};
