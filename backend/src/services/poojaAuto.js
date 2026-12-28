/**
 * Keeps the pooja guides filled in without an admin doing it by hand.
 *
 * The days a guide belongs to are fixed here (weekday, tithi, Tamil date), so
 * a guide, once it exists, appears on its own on every matching day, today and
 * in the years to come. What this job does is write the guides that are missing,
 * a few at a time, with the same DeepSeek generator as the admin page: it checks
 * on start and then every few hours, and a guide whose title exists is never
 * written twice. A failure (no key, no balance, busy) is only logged and
 * retried on the next round.
 *
 * Set POOJA_AUTO=off to turn it off, and POOJA_AUTO_STATUS=draft to have the
 * new guides wait in the admin page for review instead of going live.
 */
const { query } = require("../config/db");
const { generateGuide } = require("./aiPooja");

const EVERY_MS = 6 * 60 * 60 * 1000;
const FIRST_RUN_MS = 2 * 60 * 1000;
const PER_RUN = 6;

// `when` uses the same numbers as the admin form: weekday 0 = Sunday,
// tithi 1-15 Shukla / 16-30 Krishna, tamil_month 0 = Chithirai .. 11 = Panguni.
const OBSERVANCES = [
    // Every week
    { title: "Sunday Surya Namaskar and pooja at home", ask: "Sunday morning Surya (Sun god) pooja and Aditya Hridayam at home", when: { weekday: 0 } },
    { title: "Monday Shiva pooja at home", ask: "Monday Lord Shiva pooja at home with bilva leaves and abhishekam", when: { weekday: 1 } },
    { title: "Tuesday Murugan and Hanuman pooja at home", ask: "Tuesday Lord Murugan pooja at home (Tuesday is Murugan's day)", when: { weekday: 2 } },
    { title: "Wednesday Perumal pooja at home", ask: "Wednesday Lord Vishnu (Perumal) pooja at home", when: { weekday: 3 } },
    { title: "Thursday Guru and Sai pooja at home", ask: "Thursday Guru (Dakshinamurthy / Sai Baba) pooja at home", when: { weekday: 4 } },
    { title: "Friday Lakshmi pooja at home", ask: "Friday Goddess Lakshmi pooja at home, simple family version", when: { weekday: 5 } },
    { title: "Saturday Hanuman and Sani pooja at home", ask: "Saturday Hanuman and Lord Shani (Saturn) pooja at home with sesame oil lamps", when: { weekday: 6 } },
    // Every month
    { title: "Shukla Ekadashi vratham at home", ask: "Shukla paksha Ekadashi vratham and bhajans at home", when: { tithi: 11 } },
    { title: "Krishna Ekadashi vratham at home", ask: "Krishna paksha Ekadashi vratham and bhajans at home", when: { tithi: 26 } },
    { title: "Pradosham pooja at home (Shukla)", ask: "Pradosham (Trayodashi evening) Shiva pooja at home, with Nandi pooja", when: { tithi: 13 } },
    { title: "Pradosham pooja at home (Krishna)", ask: "Pradosham (Trayodashi evening) Shiva pooja at home, with Nandi pooja", when: { tithi: 28 } },
    { title: "Sankashti Chaturthi Ganesha pooja at home", ask: "Sankashti Chaturthi Lord Ganesha vratham and pooja at home, broken after moonrise", when: { tithi: 19 } },
    { title: "Vinayaka Chaturthi pooja at home", ask: "Shukla Chaturthi (Vinayaka Chaturthi) Ganesha pooja at home", when: { tithi: 4 } },
    { title: "Pournami Satyanarayana pooja at home", ask: "Full moon (Pournami) Satyanarayana pooja at home", when: { tithi: 15 } },
    { title: "Amavasya tarpanam and lamp pooja at home", ask: "Amavasya (new moon) ancestor remembrance, tarpanam and lamp pooja at home", when: { tithi: 30 } },
    { title: "Shashti Murugan pooja at home", ask: "Shukla Shashti Lord Murugan pooja and vratham at home", when: { tithi: 6 } },
    { title: "Krithigai Murugan pooja at home", ask: "Krithigai (Krittika nakshatra) Lord Murugan pooja at home", when: { nakshatra: 2 } },
    // Once a year
    { title: "Tamil New Year pooja at home", ask: "Tamil New Year (Chithirai 1) pooja at home with the kani (auspicious first sight)", when: { tamil_month: 0, tamil_day: 1 } },
    { title: "Thai Pongal pooja at home", ask: "Thai Pongal pooja at home, offering pongal to the Sun", when: { tamil_month: 9, tamil_day: 1 } },
    { title: "Makara Jyothi bhajans at home", ask: "Makara Sankranti evening Ayyappa bhajans and Makara Jyothi darshan at home (Sabarimala)", when: { tamil_month: 9, tamil_day: 1 } },
    { title: "Maha Shivaratri pooja at home", ask: "Maha Shivaratri night-long Shiva pooja and jagaran at home, four prahar pooja", when: { tithi: 29, tamil_month: 10 } },
    { title: "Ganesh Chaturthi pooja at home", ask: "Ganesh Chaturthi pooja at home with a clay Ganesha idol and modak", when: { tithi: 4, tamil_month: 4 } },
    { title: "Krishna Janmashtami pooja at home", ask: "Krishna Janmashtami pooja at home at midnight, with bhajans", when: { tithi: 23, tamil_month: 4 } },
    { title: "Skanda Shashti pooja at home", ask: "Skanda Shashti Lord Murugan vratham at home", when: { tithi: 6, tamil_month: 6 } },
    { title: "Karthigai Deepam at home", ask: "Karthigai Deepam festival: lighting rows of lamps at home and Shiva or Murugan pooja", when: { nakshatra: 2, tamil_month: 7 } },
    { title: "Vaikunta Ekadashi vratham at home", ask: "Vaikunta Ekadashi vratham in Margazhi, Perumal pooja and bhajans at home", when: { tithi: 11, tamil_month: 8 } },
];

const COLUMNS = ["weekday", "tithi", "nakshatra", "tamil_month", "tamil_day"];

let running = false;

const text = (value) => (typeof value === "string" ? value.trim() : "");

async function bhajanLibrary() {
    const result = await query(
        `SELECT sl.id, sl.title FROM sacred_library sl
           JOIN categories c ON c.id = sl.category_id
          WHERE c.name = 'Bhajans' AND sl.status = 'published' ORDER BY sl.title`,
    );
    return result.rows;
}

async function addGuide(apiKey, observance, status) {
    const library = await bhajanLibrary();
    const { guide, translations } = await generateGuide({
        apiKey,
        prompt: observance.ask,
        bhajanTitles: library.map((b) => b.title).join("\n"),
    });
    const byTitle = new Map(library.map((b) => [b.title.toLowerCase(), b.id]));
    const bhajans = guide.bhajans.map((t) => byTitle.get(t.toLowerCase())).filter(Boolean);
    const when = Object.fromEntries(COLUMNS.map((c) => [c, observance.when[c] ?? null]));

    const inserted = await query(
        `INSERT INTO pooja_guides (title, deity, summary, duration_minutes, materials, steps, bhajans,
             weekday, tithi, nakshatra, tamil_month, tamil_day, translations, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
         ON CONFLICT (title) DO NOTHING`,
        [
            // The title is ours, so the same guide is never written twice. The model's own
            // wording is kept in the summary and steps.
            observance.title, guide.deity, guide.summary, guide.duration_minutes,
            JSON.stringify(guide.materials), JSON.stringify(guide.steps), JSON.stringify(bhajans),
            when.weekday, when.tithi, when.nakshatra, when.tamil_month, when.tamil_day,
            JSON.stringify(translations), status,
        ],
    );
    return inserted.rowCount;
}

/**
 * Writes up to `limit` guides that are missing. Returns { created, missing, error }.
 */
async function run({ limit = PER_RUN } = {}) {
    if (running) return { created: 0, missing: null, error: "Already running." };
    running = true;
    const result = { created: 0, missing: 0, error: null };
    try {
        const settings = await query("SELECT deepseek_api_key FROM settings WHERE id = 1");
        const apiKey = text(settings.rows[0]?.deepseek_api_key);
        if (!apiKey) {
            result.error = "No DeepSeek API key in Settings.";
            return result;
        }
        const existing = new Set((await query("SELECT title FROM pooja_guides")).rows.map((r) => r.title));
        const missing = OBSERVANCES.filter((o) => !existing.has(o.title));
        result.missing = missing.length;
        const status = process.env.POOJA_AUTO_STATUS === "draft" ? "draft" : "active";

        for (const observance of missing.slice(0, limit)) {
            try {
                result.created += await addGuide(apiKey, observance, status);
                console.log(`[pooja-auto] added "${observance.title}"`);
            } catch (err) {
                result.error = err.message;
                console.error(`[pooja-auto] "${observance.title}" failed: ${err.message}`);
                // A key or balance problem will fail the rest too; try again next round.
                if (/API key|balance|busy/i.test(err.message)) break;
            }
        }
        result.missing -= result.created;
    } catch (err) {
        result.error = err.message;
        console.error("[pooja-auto] error:", err.message);
    } finally {
        running = false;
    }
    return result;
}

/** Starts the checks: soon after the server is up, then every few hours. */
function start() {
    if (process.env.POOJA_AUTO === "off") {
        console.log("[pooja-auto] off (POOJA_AUTO=off)");
        return;
    }
    const tick = () => run().then((r) => r.created && console.log(`[pooja-auto] ${r.created} added, ${r.missing} still missing`));
    setTimeout(tick, FIRST_RUN_MS).unref();
    setInterval(tick, EVERY_MS).unref();
}

module.exports = { start, run, OBSERVANCES };
