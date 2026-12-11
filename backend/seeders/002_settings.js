module.exports = async ({query}) => {
    await query(
        `INSERT INTO settings (id, app_name, playstore_link, app_store_link)
         VALUES (1, $1, $2, $3)
         ON CONFLICT (id) DO NOTHING`,
        [
            "Japam108",
            "https://play.google.com/store/apps/details?id=your.package.name",
            "https://apps.apple.com/in/app/japam108/id6841478854",
        ],
    );
};
