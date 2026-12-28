/**
 * Where a Panchangam is for: the nearest city to a position (from the GeoNames
 * list in seeders/data/cities.json), and the time zone's offset on a given day.
 *
 * Time zones go by their IANA name ("America/Chicago"), so daylight saving is
 * right for the date being viewed, not just for today. Node's built-in Intl has
 * the zone data, so no library is needed.
 */
const cities = require("../../seeders/data/cities.json"); // [name, country, lat, lon, timeZone], biggest first

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const EARTH_KM = 6371;
const rad = (d) => (d * Math.PI) / 180;

function distanceKm(lat1, lon1, lat2, lon2) {
    const a =
        Math.sin(rad(lat2 - lat1) / 2) ** 2 +
        Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
    return 2 * EARTH_KM * Math.asin(Math.sqrt(a));
}

const describe = (row, km) => {
    const [name, code, lat, lon, tz] = row;
    let country = code;
    try {
        country = regionNames.of(code) || code;
    } catch {
        /* keep the code */
    }
    return { name, country, countryCode: code, lat, lon, tz, distanceKm: km };
};

/** The closest city to a position. */
function nearestCity(lat, lon) {
    let best = null;
    let bestKm = Infinity;
    for (const row of cities) {
        // Cheap test first: a city a whole degree further in latitude cannot be closer.
        if (Math.abs(row[2] - lat) > bestKm / 111) continue;
        const km = distanceKm(lat, lon, row[2], row[3]);
        if (km < bestKm) {
            best = row;
            bestKm = km;
        }
    }
    return best ? describe(best, bestKm) : null;
}

/** The best-known city in a time zone, for a user who gave no position. */
function cityForTimeZone(tz) {
    const row = cities.find((r) => r[4] === tz);
    return row ? describe(row, null) : null;
}

const isTimeZone = (tz) => {
    if (typeof tz !== "string" || !tz || tz.length > 64) return false;
    try {
        new Intl.DateTimeFormat("en", { timeZone: tz });
        return true;
    } catch {
        return false;
    }
};

/** Minutes the zone is ahead of UTC at an instant (negative to the west). */
function offsetMinutes(tz, instant) {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        hourCycle: "h23",
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
    }).formatToParts(instant);
    const get = (type) => Number(parts.find((p) => p.type === type).value);
    const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
    return Math.round((asUtc - Math.floor(instant.getTime() / 1000) * 1000) / 60000);
}

/** The instant (UTC) at which a calendar day begins in a zone. */
function dayStartUtc(tz, year, month, day) {
    const naive = Date.UTC(year, month - 1, day);
    let start = naive - offsetMinutes(tz, new Date(naive)) * 60000;
    // The offset can differ at midnight itself (a clock change that day).
    start = naive - offsetMinutes(tz, new Date(start)) * 60000;
    return start;
}

module.exports = { nearestCity, cityForTimeZone, isTimeZone, offsetMinutes, dayStartUtc };
