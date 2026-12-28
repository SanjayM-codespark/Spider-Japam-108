/**
 * The daily Panchangam, worked out from the positions of the Sun and Moon
 * (astronomy-engine), so nothing has to be typed in or bought.
 *
 * Tithi, nakshatra, yoga and karana are the ones in force at sunrise, with the
 * time each ends. Sidereal positions use the Lahiri ayanamsa. The Tamil month
 * is the solar month, starting the day the Sun enters a sign before sunset.
 *
 * Every name comes in the app's five languages: English, Tamil, Hindi, and
 * Telugu and Malayalam (written from the Hindi, as the rest of the app does).
 */
const Astronomy = require("astronomy-engine");
const { toSouthernScripts } = require("../../seeders/lib/transliterate");
const { offsetMinutes, dayStartUtc } = require("./places");

const DEFAULT_PLACE = { name: "Chennai", country: "India", lat: 13.0827, lon: 80.2707, tz: "Asia/Kolkata" };
const HOUR = 3600 * 1000;

// ------------------------------------------------------------------ names

/** [english, tamil, hindi] for each; Telugu and Malayalam are made from the Hindi. */
const build = (rows) =>
    rows.map(([en, ta, hi]) => {
        const south = toSouthernScripts({ devanagari: hi });
        // Hindi writes a long final -aa where Telugu and Malayalam end on the
        // short "a" of the Sanskrit stem (Ardra, Chitra, Visakha), and Malayalam
        // writes the r before a consonant as a chillu.
        const te = south.te.replace(/ా(?=\s|\)|$)/g, "").replace(/ీ(?=\s|\)|$)/g, "ి");
        const ml = south.ml.replace(/ാ(?=\s|\)|$)/g, "").replace(/ീ(?=\s|\)|$)/g, "ി").replace(/ര്(?=[ക-ഹ])/g, "ർ");
        return { en, ta, hi, te, ml };
    });

const TITHI = build([
    ["Prathama", "பிரதமை", "प्रतिपदा"],
    ["Dwitiya", "துவிதியை", "द्वितीया"],
    ["Tritiya", "திருதியை", "तृतीया"],
    ["Chaturthi", "சதுர்த்தி", "चतुर्थी"],
    ["Panchami", "பஞ்சமி", "पंचमी"],
    ["Shashthi", "சஷ்டி", "षष्ठी"],
    ["Saptami", "சப்தமி", "सप्तमी"],
    ["Ashtami", "அஷ்டமி", "अष्टमी"],
    ["Navami", "நவமி", "नवमी"],
    ["Dashami", "தசமி", "दशमी"],
    ["Ekadashi", "ஏகாதசி", "एकादशी"],
    ["Dwadashi", "துவாதசி", "द्वादशी"],
    ["Trayodashi", "திரயோதசி", "त्रयोदशी"],
    ["Chaturdashi", "சதுர்த்தசி", "चतुर्दशी"],
    ["Pournami", "பௌர்ணமி", "पूर्णिमा"],
]);
const AMAVASYA = build([["Amavasya", "அமாவாசை", "अमावस्या"]])[0];

const PAKSHA = {
    shukla: build([["Shukla Paksha", "வளர்பிறை", "शुक्ल पक्ष"]])[0],
    krishna: build([["Krishna Paksha", "தேய்பிறை", "कृष्ण पक्ष"]])[0],
};

const NAKSHATRA = build([
    ["Ashwini", "அஸ்வினி", "अश्विनी"],
    ["Bharani", "பரணி", "भरणी"],
    ["Krittika", "கார்த்திகை", "कृत्तिका"],
    ["Rohini", "ரோகிணி", "रोहिणी"],
    ["Mrigashira", "மிருகசீரிடம்", "मृगशिरा"],
    ["Ardra", "திருவாதிரை", "आर्द्रा"],
    ["Punarvasu", "புனர்பூசம்", "पुनर्वसु"],
    ["Pushya", "பூசம்", "पुष्य"],
    ["Ashlesha", "ஆயில்யம்", "आश्लेषा"],
    ["Magha", "மகம்", "मघा"],
    ["Purva Phalguni", "பூரம்", "पूर्व फाल्गुनी"],
    ["Uttara Phalguni", "உத்திரம்", "उत्तर फाल्गुनी"],
    ["Hasta", "அஸ்தம்", "हस्त"],
    ["Chitra", "சித்திரை", "चित्रा"],
    ["Swati", "சுவாதி", "स्वाति"],
    ["Vishakha", "விசாகம்", "विशाखा"],
    ["Anuradha", "அனுஷம்", "अनुराधा"],
    ["Jyeshtha", "கேட்டை", "ज्येष्ठा"],
    ["Mula", "மூலம்", "मूल"],
    ["Purva Ashadha", "பூராடம்", "पूर्वाषाढ़ा"],
    ["Uttara Ashadha", "உத்திராடம்", "उत्तराषाढ़ा"],
    ["Shravana", "திருவோணம்", "श्रवण"],
    ["Dhanishta", "அவிட்டம்", "धनिष्ठा"],
    ["Shatabhisha", "சதயம்", "शतभिषा"],
    ["Purva Bhadrapada", "பூரட்டாதி", "पूर्वभाद्रपदा"],
    ["Uttara Bhadrapada", "உத்திரட்டாதி", "उत्तरभाद्रपदा"],
    ["Revati", "ரேவதி", "रेवती"],
]);

const YOGA = build([
    ["Vishkambha", "விஷ்கம்பம்", "विष्कम्भ"],
    ["Priti", "ப்ரீதி", "प्रीति"],
    ["Ayushman", "ஆயுஷ்மான்", "आयुष्मान"],
    ["Saubhagya", "சௌபாக்யம்", "सौभाग्य"],
    ["Shobhana", "சோபனம்", "शोभन"],
    ["Atiganda", "அதிகண்டம்", "अतिगण्ड"],
    ["Sukarma", "சுகர்மம்", "सुकर्मा"],
    ["Dhriti", "திருதி", "धृति"],
    ["Shula", "சூலம்", "शूल"],
    ["Ganda", "கண்டம்", "गण्ड"],
    ["Vriddhi", "விருத்தி", "वृद्धि"],
    ["Dhruva", "துருவம்", "ध्रुव"],
    ["Vyaghata", "வியாகாதம்", "व्याघात"],
    ["Harshana", "ஹர்ஷணம்", "हर्षण"],
    ["Vajra", "வஜ்ரம்", "वज्र"],
    ["Siddhi", "சித்தி", "सिद्धि"],
    ["Vyatipata", "வியதீபாதம்", "व्यतीपात"],
    ["Variyana", "வரீயான்", "वरीयान"],
    ["Parigha", "பரிகம்", "परिघ"],
    ["Shiva", "சிவம்", "शिव"],
    ["Siddha", "சித்தம்", "सिद्ध"],
    ["Sadhya", "சாத்தியம்", "साध्य"],
    ["Shubha", "சுபம்", "शुभ"],
    ["Shukla", "சுக்லம்", "शुक्ल"],
    ["Brahma", "பிரம்மம்", "ब्रह्म"],
    ["Indra", "ஐந்திரம்", "ऐन्द्र"],
    ["Vaidhriti", "வைதிருதி", "वैधृति"],
]);

const MOVABLE_KARANA = build([
    ["Bava", "பவம்", "बव"],
    ["Balava", "பாலவம்", "बालव"],
    ["Kaulava", "கௌலவம்", "कौलव"],
    ["Taitila", "தைதுலம்", "तैतिल"],
    ["Gara", "கரசை", "गर"],
    ["Vanija", "வணிசை", "वणिज"],
    ["Vishti (Bhadra)", "விஷ்டி (பத்திரை)", "विष्टि (भद्रा)"],
]);
const FIXED_KARANA = build([
    ["Shakuni", "சகுனி", "शकुनि"],
    ["Chatushpada", "சதுஷ்பாதம்", "चतुष्पाद"],
    ["Naga", "நாகவம்", "नाग"],
    ["Kimstughna", "கிம்ஸ்துக்னம்", "किंस्तुघ्न"],
]);

const WEEKDAY = build([
    ["Sunday", "ஞாயிறு", "रविवार"],
    ["Monday", "திங்கள்", "सोमवार"],
    ["Tuesday", "செவ்வாய்", "मंगलवार"],
    ["Wednesday", "புதன்", "बुधवार"],
    ["Thursday", "வியாழன்", "गुरुवार"],
    ["Friday", "வெள்ளி", "शुक्रवार"],
    ["Saturday", "சனி", "शनिवार"],
]);

// The Tamil solar months, from the Sun entering Mesha.
const TAMIL_MONTH = build([
    ["Chithirai", "சித்திரை", "मेष"],
    ["Vaikasi", "வைகாசி", "वृषभ"],
    ["Aani", "ஆனி", "मिथुन"],
    ["Aadi", "ஆடி", "कर्क"],
    ["Aavani", "ஆவணி", "सिंह"],
    ["Purattasi", "புரட்டாசி", "कन्या"],
    ["Aippasi", "ஐப்பசி", "तुला"],
    ["Karthigai", "கார்த்திகை", "वृश्चिक"],
    ["Margazhi", "மார்கழி", "धनु"],
    ["Thai", "தை", "मकर"],
    ["Maasi", "மாசி", "कुंभ"],
    ["Panguni", "பங்குனி", "मीन"],
]);

// Which eighth of the day (from sunrise) each weekday's inauspicious hour is.
// Index 0 is Sunday.
const RAHU = [8, 2, 7, 5, 6, 4, 3];
const YAMA = [5, 4, 3, 2, 1, 7, 6];
const GULIKA = [7, 6, 5, 4, 3, 2, 1];

// ------------------------------------------------------------------ maths

const mod = (value, size) => ((value % size) + size) % size;

/** Lahiri ayanamsa in degrees, accurate to a few arc-seconds this century. */
const ayanamsa = (date) => 23.853 + 0.013969 * ((date.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.25 * 24 * HOUR));

const sunLongitude = (date) => Astronomy.SunPosition(date).elon;
const moonLongitude = (date) => Astronomy.EclipticGeoMoon(date).lon;
const sidereal = (longitude, date) => mod(longitude - ayanamsa(date), 360);

/** Angle from the Sun to the Moon: 0 at new moon, 180 at full moon. */
const elongation = (date) => mod(moonLongitude(date) - sunLongitude(date), 360);
const moonSidereal = (date) => sidereal(moonLongitude(date), date);
const yogaAngle = (date) => mod(sidereal(sunLongitude(date), date) + moonSidereal(date), 360);

/**
 * When `angle(date)` next passes a multiple of `size` degrees, searching
 * forward from `from`. The angles used here only ever increase, so the first
 * change of whole number is the answer; stepped through, then narrowed to a
 * second.
 */
function nextBoundary(angle, size, from) {
    const index = (date) => Math.floor(angle(date) / size);
    const start = index(from);
    let low = from.getTime();
    let high = low;
    for (let step = 0; step < 96; step++) {
        high = low + 30 * 60 * 1000;
        if (index(new Date(high)) !== start) break;
        low = high;
    }
    while (high - low > 1000) {
        const middle = (low + high) / 2;
        if (index(new Date(middle)) === start) low = middle;
        else high = middle;
    }
    return new Date(high);
}

// ------------------------------------------------------------------ the day

/** A UTC instant as "HH:MM" on the clock at the place, and whether it is a later day. */
const clock = (date, tz, dayEndUtc) => {
    if (!date) return null;
    const local = new Date(date.getTime() + offsetMinutes(tz, date) * 60000);
    const hh = String(local.getUTCHours()).padStart(2, "0");
    const mm = String(local.getUTCMinutes()).padStart(2, "0");
    return { time: `${hh}:${mm}`, nextDay: date.getTime() >= dayEndUtc };
};

const timeOf = (date, tz) => (date ? clock(date, tz, Infinity).time : null);

function riseSet(body, observer, direction, from) {
    const found = Astronomy.SearchRiseSet(body, observer, direction, from, 1);
    return found ? found.date : null;
}

function karanaAt(date) {
    const index = Math.floor(elongation(date) / 6); // 0..59
    if (index === 0) return FIXED_KARANA[3];
    if (index >= 57) return FIXED_KARANA[index - 57];
    return MOVABLE_KARANA[(index - 1) % 7];
}

function tithiAt(date) {
    const number = Math.floor(elongation(date) / 12) + 1; // 1..30
    const paksha = number <= 15 ? "shukla" : "krishna";
    const inPaksha = number <= 15 ? number : number - 15;
    const name = number === 30 ? AMAVASYA : TITHI[inPaksha - 1];
    return { number, paksha: PAKSHA[paksha], pakshaKey: paksha, name };
}

/** The Tamil month and day the date falls on, going by the Sun at sunset. */
function tamilDate(sunset) {
    const signAt = (date) => Math.floor(sidereal(sunLongitude(date), date) / 30);
    const month = signAt(sunset);
    let day = 1;
    while (day < 33 && signAt(new Date(sunset.getTime() - day * 24 * HOUR)) === month) day++;
    return { month: TAMIL_MONTH[month], monthIndex: month, day };
}

/**
 * @param {string} dateText  "YYYY-MM-DD", the day at the place
 * @param {{lat:number, lon:number, tz:string, name?:string}} place  tz is an IANA name
 */
function dayPanchangam(dateText, place = DEFAULT_PLACE) {
    const [year, month, dayOfMonth] = dateText.split("-").map(Number);
    const tz = place.tz;
    const dayStart = dayStartUtc(tz, year, month, dayOfMonth); // local midnight, as UTC
    const dayEnd = dayStartUtc(tz, ...nextDay(year, month, dayOfMonth));
    const observer = new Astronomy.Observer(place.lat, place.lon, 10);
    const from = new Date(dayStart);

    const sunriseFound = riseSet(Astronomy.Body.Sun, observer, +1, from);
    const sunsetFound = riseSet(Astronomy.Body.Sun, observer, -1, from);
    // Near the poles the Sun may not rise or set that day. Noon and 6 pm stand
    // in so the rest can still be worked out, and the timings are left blank.
    const polar = !sunriseFound || !sunsetFound || sunriseFound > new Date(dayEnd) || sunsetFound > new Date(dayEnd);
    const sunrise = polar ? new Date(dayStart + 12 * HOUR) : sunriseFound;
    const sunset = polar ? new Date(dayStart + 18 * HOUR) : sunsetFound;
    const moonrise = riseSet(Astronomy.Body.Moon, observer, +1, from);
    const moonset = riseSet(Astronomy.Body.Moon, observer, -1, from);
    const onThisDay = (date) => (date && date.getTime() < dayEnd ? date : null);

    const ends = (angle, size) => clock(nextBoundary(angle, size, sunrise), tz, dayEnd);

    const tithi = tithiAt(sunrise);
    const nakshatraIndex = Math.floor(moonSidereal(sunrise) / (360 / 27));
    const nakshatra = NAKSHATRA[nakshatraIndex];
    const yoga = YOGA[Math.floor(yogaAngle(sunrise) / (360 / 27))];
    const karana = karanaAt(sunrise);

    const weekdayIndex = new Date(Date.UTC(year, month - 1, dayOfMonth)).getUTCDay();
    const eighth = (sunset.getTime() - sunrise.getTime()) / 8;
    const part = (n) =>
        polar
            ? { start: null, end: null }
            : {
                  start: timeOf(new Date(sunrise.getTime() + (n - 1) * eighth), tz),
                  end: timeOf(new Date(sunrise.getTime() + n * eighth), tz),
              };
    const tamil = tamilDate(sunset);

    return {
        date: dateText,
        place: {
            name: place.name || "",
            country: place.country || "",
            lat: place.lat,
            lon: place.lon,
            tz,
            near: Boolean(place.near),
            isDefault: Boolean(place.isDefault),
        },
        polar,
        weekday: WEEKDAY[weekdayIndex],
        weekdayIndex,
        sunrise: polar ? null : timeOf(sunrise, tz),
        sunset: polar ? null : timeOf(sunset, tz),
        moonrise: timeOf(onThisDay(moonrise), tz),
        moonset: timeOf(onThisDay(moonset), tz),
        tithi: {
            name: tithi.name,
            number: tithi.number,
            paksha: tithi.paksha,
            pakshaKey: tithi.pakshaKey,
            ends: ends(elongation, 12),
        },
        nakshatra: { name: nakshatra, index: nakshatraIndex, ends: ends(moonSidereal, 360 / 27) },
        yoga: { name: yoga, ends: ends(yogaAngle, 360 / 27) },
        karana: { name: karana, ends: ends(elongation, 6) },
        tamil: { month: tamil.month, monthIndex: tamil.monthIndex, day: tamil.day },
        rahuKalam: part(RAHU[weekdayIndex]),
        yamagandam: part(YAMA[weekdayIndex]),
        gulikai: part(GULIKA[weekdayIndex]),
    };
}

/** The calendar day after year-month-day, as [year, month, day]. */
function nextDay(year, month, day) {
    const next = new Date(Date.UTC(year, month - 1, day + 1));
    return [next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate()];
}

// The name tables, for the copy the mobile app works the day out with.
const NAMES = { TITHI, AMAVASYA, PAKSHA, NAKSHATRA, YOGA, MOVABLE_KARANA, FIXED_KARANA, WEEKDAY, TAMIL_MONTH };

module.exports = { NAMES, dayPanchangam, DEFAULT_PLACE, NAKSHATRA, TITHI, AMAVASYA, TAMIL_MONTH, WEEKDAY };
