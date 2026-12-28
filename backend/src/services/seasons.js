/**
 * The festival season the Sacred Library is in today, so the app can list the
 * cards for that season first. Nothing is hidden: only the order changes.
 *
 * A season is worked out from the Panchangam of the day in India (Tamil month,
 * tithi), not from the calendar month, so it follows the festival from year to
 * year. Cards are matched to a season by words in their name (a subcategory
 * such as "Ayyappan Songs") or in a reading's deity or title.
 *
 * To add a season: add an entry below. `months` are Tamil months (0 Chithirai
 * .. 11 Panguni); `tithis` (1-30) and `days` (Tamil day of month) narrow it
 * down when given. When two seasons overlap, the earlier one comes first.
 */
const { dayPanchangam } = require("./panchangam");

const SEASONS = [
    // Mandala season: Karthigai 1 to Makara Jyothi on Thai 1.
    { name: "Ayyappa", words: ["ayyappa", "ayyappan", "sabarimala", "harivarasanam"], months: [7, 8] },
    { name: "Ayyappa", words: ["ayyappa", "ayyappan", "sabarimala", "harivarasanam"], months: [9], days: [1, 1] },
    // Thaipusam: the rest of the month of Thai.
    { name: "Murugan", words: ["murugan", "muruga", "subramanya", "skanda", "kandha"], months: [9], days: [2, 32] },
    // Skanda Shashti: the first six days of the waxing moon in Aippasi.
    { name: "Murugan", words: ["murugan", "muruga", "subramanya", "skanda", "kandha"], months: [6], tithis: [1, 6] },
    // Navaratri: the nine nights of the waxing moon in Purattasi.
    { name: "Devi", words: ["amman", "devi", "goddess", "durga", "lakshmi", "saraswati"], months: [5], tithis: [1, 10] },
    // Maha Shivaratri, in Maasi.
    { name: "Shiva", words: ["shiva", "sivan", "siva"], months: [10], tithis: [26, 29] },
    // Ganesh Chaturthi, in Aavani.
    { name: "Ganesha", words: ["ganesh", "ganesha", "ganapati", "vinayagar", "vinayaka"], months: [4], tithis: [1, 4] },
    // Krishna Janmashtami, in Aavani.
    { name: "Krishna", words: ["krishna", "perumal", "vishnu", "govinda"], months: [4], tithis: [16, 23] },
    // Rama Navami, in Panguni.
    { name: "Rama", words: ["rama", "ramar", "raghava"], months: [11], tithis: [1, 9] },
];

const within = (value, range) => !range || (value >= range[0] && value <= range[1]);

// Worked out once per Indian day.
let cached = { day: null, seasons: [] };

/** The date today in India, "YYYY-MM-DD". */
const indiaToday = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

/** The seasons on now, as [{ name, words }], most important first. */
function currentSeasons() {
    const day = indiaToday();
    if (cached.day !== day) {
        const today = dayPanchangam(day);
        const month = today.tamil.monthIndex;
        const seasons = SEASONS.filter(
            (s) =>
                s.months.includes(month) &&
                within(today.tithi.number, s.tithis) &&
                within(today.tamil.day, s.days),
        ).map(({ name, words }) => ({
            name,
            regex: new RegExp(`\\b(${words.join("|")})`, "i"),
        }));
        cached = { day, seasons };
    }
    return cached.seasons;
}

/** How early a card with these texts should come: 0 for the first season, 1 for the next, ... or null. */
function rank(seasons, ...texts) {
    const joined = texts.filter(Boolean).join(" ");
    const index = seasons.findIndex((s) => s.regex.test(joined));
    return index === -1 ? null : index;
}

/** A stable sort that puts ranked cards first, in season order; others keep their order. */
function sortBySeason(rows, seasons, texts) {
    if (!seasons.length) return rows;
    const ranked = rows.map((row, i) => ({ row, i, r: rank(seasons, ...texts(row)) }));
    ranked.sort((a, b) => (a.r ?? 99) - (b.r ?? 99) || a.i - b.i);
    return ranked.map((x) => x.row);
}

module.exports = { currentSeasons, sortBySeason, rank, SEASONS };
