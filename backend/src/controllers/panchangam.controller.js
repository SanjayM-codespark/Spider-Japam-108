const { query } = require("../config/db");
const { dayPanchangam, DEFAULT_PLACE } = require("../services/panchangam");
const { guidesForDay } = require("../services/poojaGuides");
const { nearestCity, cityForTimeZone, isTimeZone, offsetMinutes } = require("../services/places");

const LANGUAGES = ["ta", "hi", "te", "ml"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const isRealDate = (text) => {
    if (!DATE.test(text)) return false;
    const date = new Date(`${text}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
};

/** Today in a time zone, as YYYY-MM-DD. */
const todayIn = (tz) => new Date(Date.now() + offsetMinutes(tz, new Date()) * 60000).toISOString().slice(0, 10);

// Further than this from any listed city, the name is left out.
const NAMED_WITHIN_KM = 100;
// Further than this, it is "near" the city rather than in it.
const IN_CITY_KM = 12;

/**
 * Where to work the day out: the user's own position when given (named for the
 * nearest city), else the best-known city of their time zone, else Chennai.
 * `tz` is the phone's or browser's IANA zone, used when it is valid, so a
 * position near a border still gets the clock the user actually lives by.
 */
function readPlace(query) {
    const given = isTimeZone(query.tz) ? query.tz : null;
    const hasPosition = query.lat !== undefined && query.lon !== undefined;
    const lat = number(query.lat, null, -90, 90);
    const lon = number(query.lon, null, -180, 180);

    if (hasPosition && lat !== null && lon !== null) {
        const city = nearestCity(lat, lon);
        const named = city && city.distanceKm <= NAMED_WITHIN_KM;
        return {
            name: named ? city.name : "",
            country: named ? city.country : "",
            lat,
            lon,
            tz: given || (city ? city.tz : DEFAULT_PLACE.tz),
            near: Boolean(named && city.distanceKm > IN_CITY_KM),
        };
    }
    const city = given ? cityForTimeZone(given) : null;
    if (city) {
        return { name: city.name, country: city.country, lat: city.lat, lon: city.lon, tz: given, near: false, fromZone: true };
    }
    return { ...DEFAULT_PLACE, isDefault: true };
}

const number = (value, fallback, min, max) => {
    const n = value === "" || value === undefined ? NaN : Number(value);
    return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
};

const festivalOf = (row) => ({
    id: row.id,
    date: row.festival_date,
    name: row.name,
    translations: row.translations || {},
    notes: row.notes || "",
});

/** "YYYY-MM-DD" of a DATE column, without the server's time zone shifting it. */
const SELECT_FESTIVAL = `SELECT id, to_char(festival_date, 'YYYY-MM-DD') AS festival_date, name, translations, notes
                         FROM panchangam_festivals`;

/** The day's Panchangam with the festivals added for it. */
async function readDay(req) {
    const place = readPlace(req.query);
    const date = typeof req.query.date === "string" && req.query.date ? req.query.date : todayIn(place.tz);
    if (!isRealDate(date)) {
        const err = new Error("Use a date like 2026-12-24.");
        err.status = 400;
        throw err;
    }
    const festivals = await query(
        `${SELECT_FESTIVAL} WHERE festival_date = $1 ORDER BY name`,
        [date],
    );
    const day = dayPanchangam(date, place);
    return { ...day, festivals: festivals.rows.map(festivalOf), guides: await guidesForDay(day) };
}

const fail = (res, err, what) => {
    if (err.status) return res.status(err.status).json({ success: false, message: err.message });
    console.error(`${what} error:`, err);
    return res.status(500).json({ success: false, message: `Failed to ${what}.` });
};

async function getDay(req, res) {
    try {
        return res.json({ success: true, panchangam: await readDay(req) });
    } catch (err) {
        return fail(res, err, "load the Panchangam");
    }
}

// ----------------------------------------------------------------- admin

const cleanText = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

function cleanTranslations(value) {
    const result = {};
    for (const language of LANGUAGES) {
        const name = cleanText(value?.[language]?.name, 160);
        if (name) result[language] = { name };
    }
    return result;
}

async function listFestivals(req, res) {
    try {
        const month = typeof req.query.month === "string" ? req.query.month : "";
        const params = [];
        let where = "";
        if (/^\d{4}-\d{2}$/.test(month)) {
            params.push(`${month}-01`);
            where = "WHERE festival_date >= $1::date AND festival_date < ($1::date + INTERVAL '1 month')";
        }
        const result = await query(`${SELECT_FESTIVAL} ${where} ORDER BY festival_date, name`, params);
        return res.json({ success: true, festivals: result.rows.map(festivalOf) });
    } catch (err) {
        return fail(res, err, "load the festivals");
    }
}

function readFestival(body) {
    const date = cleanText(body?.date, 10);
    const name = cleanText(body?.name, 160);
    if (!isRealDate(date)) return { error: "Choose the date of the festival." };
    if (!name) return { error: "Enter the festival name." };
    return {
        date,
        name,
        translations: cleanTranslations(body?.translations),
        notes: cleanText(body?.notes, 1000),
    };
}

async function createFestival(req, res) {
    const f = readFestival(req.body);
    if (f.error) return res.status(400).json({ success: false, message: f.error });
    try {
        const result = await query(
            `INSERT INTO panchangam_festivals (festival_date, name, translations, notes)
             VALUES ($1, $2, $3, $4) RETURNING id`,
            [f.date, f.name, JSON.stringify(f.translations), f.notes],
        );
        return res.status(201).json({ success: true, message: "Festival added.", id: result.rows[0].id });
    } catch (err) {
        return fail(res, err, "add the festival");
    }
}

async function updateFestival(req, res) {
    const f = readFestival(req.body);
    if (f.error) return res.status(400).json({ success: false, message: f.error });
    try {
        const result = await query(
            `UPDATE panchangam_festivals
                SET festival_date = $1, name = $2, translations = $3, notes = $4, updated_at = NOW()
              WHERE id = $5`,
            [f.date, f.name, JSON.stringify(f.translations), f.notes, req.params.id],
        );
        if (result.rowCount === 0) {
            return res.status(404).json({ success: false, message: "Festival not found." });
        }
        return res.json({ success: true, message: "Festival updated." });
    } catch (err) {
        return fail(res, err, "update the festival");
    }
}

async function deleteFestival(req, res) {
    try {
        const result = await query("DELETE FROM panchangam_festivals WHERE id = $1", [req.params.id]);
        if (result.rowCount === 0) {
            return res.status(404).json({ success: false, message: "Festival not found." });
        }
        return res.json({ success: true, message: "Festival deleted." });
    } catch (err) {
        return fail(res, err, "delete the festival");
    }
}

module.exports = { getDay, listFestivals, createFestival, updateFestival, deleteFestival };
