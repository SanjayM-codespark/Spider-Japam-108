const {seedSacredLibrary} = require("./lib/sacredLibrary");

// Runs once through `npm run seed` / app start-up. To run it on its own, use
// `npm run seed:sacred-library`.
module.exports = async (db) => {
    const stats = await seedSacredLibrary(db);
    console.log(
        `[seed] sacred library: ${stats.categories.created} categories, `
        + `${stats.subcategories.created} subcategories, ${stats.content.created} content added`,
    );
};
