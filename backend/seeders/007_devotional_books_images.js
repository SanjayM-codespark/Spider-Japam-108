const {applySubcategoryImages} = require("./lib/subcategoryImages");
const books = require("./data/devotional-books.json");

// The subcategories that 006 created. The other subcategories the books use
// already existed and have their images.
const NEW_SUBCATEGORIES = [
    "Potri (போற்றி)",
    "Gayatri Mantras",
    "Vinayagar Songs",
    "Murugan Songs",
    "Sivan Songs",
    "Amman Songs",
    "Perumal Songs",
    "Karuppannaswamy Songs",
    "Ayyappan Songs",
];

module.exports = async (db) => {
    const known = books.flatMap(c => c.subcategories.map(s => s.name));
    const stats = await applySubcategoryImages(db, {
        names: NEW_SUBCATEGORIES.filter(name => known.includes(name)),
    });
    console.log(
        `[seed] subcategory images: ${stats.set} set, ${stats.skipped} already had one`
        + (stats.unmatched.length ? `, no image file for: ${stats.unmatched.join(", ")}` : ""),
    );
};
