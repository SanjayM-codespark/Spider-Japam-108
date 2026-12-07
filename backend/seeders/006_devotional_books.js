const {seedSacredLibrary} = require("./lib/sacredLibrary");
const books = require("./data/devotional-books.json");

// Tamil namavalis, mantras, stotras and songs from the two books of the Sri
// Ayyappa Sahasranama Parayana Kuzhu. Runs once through `npm run seed` / app
// start-up and only inserts what is missing.
module.exports = async (db) => {
    const stats = await seedSacredLibrary(db, books);
    console.log(
        `[seed] devotional books: ${stats.subcategories.created} subcategories, `
        + `${stats.content.created} content added, ${stats.content.existing} already present`,
    );
};
