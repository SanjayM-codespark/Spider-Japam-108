/**
 * Which pooja guides belong to a day, going by that day's Panchangam.
 * A guide matches when every "when" column it has set agrees with the day.
 */
const { query } = require("../config/db");

const WHEN = ["weekday", "tithi", "nakshatra", "tamil_month", "tamil_day"];

/** The day's values for each "when" column. */
const valuesOf = (day) => ({
    weekday: day.weekdayIndex,
    tithi: day.tithi.number,
    nakshatra: day.nakshatra.index,
    tamil_month: day.tamil.monthIndex,
    tamil_day: day.tamil.day,
});

/** A short form of a guide, for the day's list: no steps. */
const brief = (row) => ({
    id: row.id,
    title: row.title,
    deity: row.deity,
    summary: row.summary,
    durationMinutes: row.duration_minutes,
    translations: Object.fromEntries(
        Object.entries(row.translations || {}).map(([language, text]) => [
            language,
            { title: text.title, summary: text.summary },
        ]),
    ),
});

async function guidesForDay(day) {
    const result = await query(
        `SELECT id, title, deity, summary, duration_minutes, translations,
                weekday, tithi, nakshatra, tamil_month, tamil_day,
                to_char(on_date, 'YYYY-MM-DD') AS on_date
           FROM pooja_guides WHERE status = 'active' ORDER BY title`,
    );
    const today = valuesOf(day);
    return result.rows
        .filter((row) => {
            const set = WHEN.filter((column) => row[column] !== null);
            if (row.on_date) set.push("on_date");
            if (set.length === 0) return false;
            return set.every((column) => (column === "on_date" ? row.on_date === day.date : row[column] === today[column]));
        })
        .map(brief);
}

module.exports = { guidesForDay, WHEN };
