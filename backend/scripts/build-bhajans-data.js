// Builds backend/seeders/data/bhajans.json from https://ayyappasamaaj.org/bhajans/
//     npm run build:bhajans            (all)
//     npm run build:bhajans -- 5       (first 5 texts only, to try it)
//
// Run once, on a computer, and commit the JSON. The server's seeder only reads
// that file, so it needs no internet, no pdftotext and no DeepSeek credit.
//
// For each text it downloads every language's PDF the site has and reads the
// lyrics out with `pdftotext`. Languages the site lacks (Hindi always, the
// others for most songs) are written by DeepSeek by *transliterating* the
// site's own lyrics into that script, never by rewriting them. If DeepSeek
// fails for a script, the rule-based converter in seeders/lib/transliterate.js
// is used instead. Progress is cached, so a stopped run carries on.
const fs = require("fs");
const os = require("os");
const path = require("path");
const {execFile} = require("child_process");
const {promisify} = require("util");

require("dotenv").config({path: path.join(__dirname, "..", ".env")});

const {pool} = require("../src/config/db");
const {toOtherScripts, toSouthernScripts} = require("../seeders/lib/transliterate");

const run = promisify(execFile);
const SITE = "https://ayyappasamaaj.org";
const OUT = path.join(__dirname, "..", "seeders", "data", "bhajans.json");
const CACHE = process.env.BHAJANS_CACHE || path.join(os.tmpdir(), "bhajans-cache");
const LIMIT = Number(process.argv[2]) || Infinity;
const WORKERS = 5;

const LANGS = ["en", "ta", "hi", "te", "ml"];
const SITE_LANG = {0: "en", 1: "ta", 2: "te", 3: "hi", 4: "ml"}; // 3 is Sanskrit, in Devanagari
const RANGE = {
    ta: /[\u0B80-\u0BFF]/g,
    hi: /[\u0900-\u097F]/g,
    te: /[\u0C00-\u0C7F]/g,
    ml: /[\u0D00-\u0D7F]/g,
    en: /[A-Za-z]/g,
};
const SCRIPT_NAME = {
    en: "English letters (romanized)",
    ta: "Tamil script",
    hi: "Devanagari script (Hindi)",
    te: "Telugu script",
    ml: "Malayalam script",
};
const SOURCE = {
    en: "Ayyappa Samaaj (ayyappasamaaj.org)",
    ta: "ஐயப்பா சமாஜ் (ayyappasamaaj.org)",
    hi: "अय्यप्पा समाज (ayyappasamaaj.org)",
    te: "అయ్యప్ప సమాజ్ (ayyappasamaaj.org)",
    ml: "അയ്യപ്പ സമാജ് (ayyappasamaaj.org)",
};

// Site category -> where it goes in our library, and the deity in 5 languages.
const D = (en, ta, hi, te, ml) => ({en, ta, hi, te, ml});
const PLACE = {
    Thodayamangalam: ["Bhajans", "Thodayamangalam Bhajans", D("Lord Vishnu and Lord Rama", "விஷ்ணு மற்றும் ராமர்", "भगवान विष्णु और राम", "విష్ణువు మరియు రాముడు", "വിഷ്ണുവും ശ്രീരാമനും")],
    Ganesha: ["Bhajans", "Vinayagar Songs", D("Lord Ganesha", "விநாயகர்", "भगवान गणेश", "వినాయకుడు", "ഗണപതി")],
    Guru: ["Bhajans", "Guru Bhajans", D("Guru", "குரு", "गुरु", "గురువు", "ഗുരു")],
    Muruga: ["Bhajans", "Murugan Songs", D("Lord Murugan", "முருகன்", "भगवान मुरुगन", "మురుగన్", "മുരുകൻ")],
    Devi: ["Bhajans", "Amman Songs", D("Goddess Devi", "அம்மன்", "देवी माँ", "అమ్మవారు", "ദേവി")],
    Shiva: ["Bhajans", "Sivan Songs", D("Lord Shiva", "சிவன்", "भगवान शिव", "శివుడు", "ശിവൻ")],
    Vishnu: ["Bhajans", "Perumal Songs", D("Lord Vishnu", "பெருமாள்", "भगवान विष्णु", "విష్ణువు", "വിഷ്ണു")],
    Rama: ["Bhajans", "Rama Bhajans", D("Lord Rama", "ராமர்", "भगवान राम", "శ్రీరాముడు", "ശ്രീരാമൻ")],
    Panduranga: ["Bhajans", "Panduranga Bhajans", D("Lord Panduranga", "பாண்டுரங்கன்", "भगवान पांडुरंग", "పాండురంగడు", "പാണ്ഡുരംഗൻ")],
    Ayyappa: ["Bhajans", "Ayyappan Songs", D("Lord Ayyappa", "ஐயப்பன்", "भगवान अय्यप्पा", "అయ్యప్ప స్వామి", "അയ്യപ്പൻ")],
    Hanuman: ["Bhajans", "Hanuman Bhajans", D("Lord Hanuman", "அனுமன்", "हनुमान जी", "హనుమంతుడు", "ഹനുമാൻ")],
    Shlokas: ["Slokas", "Ayyappa Slokas", D("Lord Ayyappa", "ஐயப்பன்", "भगवान अय्यप्पा", "అయ్యప్ప స్వామి", "അയ്യപ്പൻ")],
    Puja: ["Prayers", "Puja Vidhi", D("Lord Ayyappa", "ஐயப்பன்", "भगवान अय्यप्पा", "అయ్యప్ప స్వామి", "അയ്യപ്പൻ")],
    Stotram: ["Stotras", "Ayyappa Stotras", D("Lord Ayyappa", "ஐயப்பன்", "भगवान अय्यप्पा", "అయ్యప్ప స్వామి", "അയ്യപ്പൻ")],
    Namavali: ["Namavalis", "Ayyappa Namavalis", D("Lord Ayyappa", "ஐயப்பன்", "भगवान अय्यप्पा", "అయ్యప్ప స్వామి", "അയ്യപ്പൻ")],
};
// Names of the subcategories this file may create, in the app's other languages.
const SUB_NAMES = {
    "Thodayamangalam Bhajans": {ta: "தோடய மங்களம் பஜனைகள்", hi: "तोडय मंगलम भजन", te: "తోడయ మంగళం భజనలు", ml: "തോടയ മംഗളം ഭജനകൾ"},
    "Guru Bhajans": {ta: "குரு பஜனைகள்", hi: "गुरु भजन", te: "గురు భజనలు", ml: "ഗുരു ഭജനകൾ"},
    "Panduranga Bhajans": {ta: "பாண்டுரங்க பஜனைகள்", hi: "पांडुरंग भजन", te: "పాండురంగ భజనలు", ml: "പാണ്ഡുരംഗ ഭജനകൾ"},
    "Hanuman Bhajans": {ta: "அனுமன் பஜனைகள்", hi: "हनुमान भजन", te: "హనుమాన్ భజనలు", ml: "ഹനുമാൻ ഭജനകൾ"},
    "Ayyappa Slokas": {ta: "ஐயப்பன் ஸ்லோகங்கள்", hi: "अय्यप्पा श्लोक", te: "అయ్యప్ప శ్లోకాలు", ml: "അയ്യപ്പ ശ്ലോകങ്ങൾ"},
    "Puja Vidhi": {ta: "பூஜை விதி", hi: "पूजा विधि", te: "పూజా విధి", ml: "പൂജാ വിധി"},
    "Ayyappa Stotras": {ta: "ஐயப்பன் ஸ்தோத்திரங்கள்", hi: "अय्यप्पा स्तोत्र", te: "అయ్యప్ప స్తోత్రాలు", ml: "അയ്യപ്പ സ്തോത്രങ്ങൾ"},
    "Ayyappa Namavalis": {ta: "ஐயப்பன் நாமாவளிகள்", hi: "अय्यप्पा नामावली", te: "అయ్యప్ప నామావళులు", ml: "അയ്യപ്പ നാമാവലികൾ"},
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const letters = (text, lang) => (text.match(RANGE[lang]) || []).length;
const allLetters = (text) => (text.match(/\p{L}/gu) || []).length;

// ---------------------------------------------------------------- the site

async function download(url, file) {
    if (fs.existsSync(file)) return;
    for (let attempt = 1; ; attempt++) {
        try {
            const res = await fetch(url, {headers: {"User-Agent": "Mozilla/5.0"}, signal: AbortSignal.timeout(60000)});
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
            return;
        } catch (err) {
            if (attempt >= 4) throw new Error(`${url}: ${err.message}`);
            await sleep(1500 * attempt);
        }
    }
}

/** A PDF's title and lyrics, without the header and page footers. */
async function readPdf(id) {
    const file = path.join(CACHE, `${id}.pdf`);
    await download(`${SITE}/bhajans/pdf/${id}/`, file);
    const {stdout} = await run("pdftotext", ["-enc", "UTF-8", "-layout", file, "-"], {maxBuffer: 32 * 1024 * 1024});
    const lines = stdout
        .replace(/\f/g, "\n")
        .split(/\r?\n/)
        .map((l) => l.replace(/\s+$/, ""))
        .filter((l) => !/Ayyappa Samaaj\s*\S?\s*ayyappasamaaj\.org\s*\d*\s*\/\s*\d+\s*$/i.test(l))
        .filter((l) => !/^\s*ayyappasamaaj\.org\s*\d*\s*\/\s*\d+\s*$/i.test(l));
    const title = (lines.shift() || "").trim();
    while (lines.length && !lines[0].trim()) lines.shift();
    if (/·|\u00b7|\ufffd/.test(lines[0] || "") && lines[0].length < 60) lines.shift(); // "Ayyappa · Tamil"
    const body = lines
        .map((l) => l.trim())
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    return {title, body};
}

// ---------------------------------------------------------------- DeepSeek

async function deepseek(apiKey, system, user, maxTokens = 16000) {
    for (let attempt = 1; ; attempt++) {
        try {
            const res = await fetch("https://api.deepseek.com/chat/completions", {
                method: "POST",
                headers: {Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json"},
                body: JSON.stringify({
                    model: "deepseek-flash",
                    thinking: {type: "disabled"},
                    response_format: {type: "json_object"},
                    max_tokens: maxTokens,
                    messages: [{role: "system", content: system}, {role: "user", content: user}],
                }),
                signal: AbortSignal.timeout(240000),
            });
            if (res.status === 401 || res.status === 402) {
                throw Object.assign(new Error(`DeepSeek HTTP ${res.status} (check key / balance)`), {fatal: true});
            }
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const choice = data.choices?.[0];
            if (choice?.finish_reason === "length") throw new Error("reply too long");
            return JSON.parse(choice.message.content);
        } catch (err) {
            if (err.fatal || attempt >= 3) throw err;
            await sleep(2000 * attempt);
        }
    }
}

const SCRIPT_SYSTEM = `You convert devotional lyrics from one writing system into others. This is TRANSLITERATION: keep every word, repeat and line exactly as sung; never translate, shorten, correct or add words.
Rules:
- Output one line for every input line, in the same order, and keep blank lines between verses.
- Keep markers such as (Sami ponnayyappa), x2, Chorus the same way, written in the target script.
- Spell each word the way the song's own language is written (a Tamil song in Tamil letters is real Tamil spelling; Sanskrit words in Sanskrit spelling), not letter by letter.
- If a reference version in a native script is given, treat its spelling as authoritative.
- Plain text only, no Markdown, no notes.
Reply with one JSON object: {"<code>": {"title": "", "content": ""}} for each requested code.`;

const META_SYSTEM = `You write short catalogue notes for a Hindu devotional app. Use only what the lyrics themselves say; do not invent history or facts.
Reply with one JSON object:
{"short_description": {"en":"","ta":"","hi":"","te":"","ml":""}, "meaning": {"en":"","ta":"","hi":"","te":"","ml":""}}
"short_description" is one plain line (under 110 characters). "meaning" is 2 to 3 sentences giving the gist and spirit of the song. Write each language in its own script with natural, respectful wording.`;

const validScript = (text, lang, wanted) => {
    if (!text || !allLetters(text)) return false;
    if (letters(text, lang) / allLetters(text) < 0.7) return false;
    const count = (t) => t.split("\n").filter((l) => l.trim()).length;
    return Math.abs(count(text) - wanted) <= Math.max(2, wanted * 0.15);
};

async function transliterate(apiKey, {title, body, reference}, langs, hint) {
    const wanted = body.split("\n").filter((l) => l.trim()).length;
    const out = {};
    const ask = async (list) => {
        const refText = Object.entries(reference)
            .map(([l, r]) => `Reference in ${SCRIPT_NAME[l]}:\nTitle: ${r.title}\n${r.content}`)
            .join("\n\n");
        const reply = await deepseek(
            apiKey,
            SCRIPT_SYSTEM,
            `Requested codes: ${list.join(", ")} (${list.map((l) => `${l} = ${SCRIPT_NAME[l]}`).join("; ")}).\n` +
            `Song language: ${hint}.\n\nSource title: ${title}\nSource lyrics:\n${body}\n\n${refText}`,
        );
        for (const l of list) {
            const v = reply?.[l];
            const content = typeof v?.content === "string" ? v.content.trim() : "";
            const t = typeof v?.title === "string" ? v.title.trim() : "";
            if (t && validScript(content, l, wanted)) out[l] = {title: t, content};
        }
    };
    try {
        await ask(langs);
        for (const l of langs.filter((x) => !out[x])) await ask([l]); // one at a time for what failed
    } catch (err) {
        if (err.fatal) throw err;
    }
    return out;
}

/** Last resort: the app's own rule-based converter. */
function fallbackScripts(title, body, missing, sanskrit) {
    const opts = {sanskrit};
    const fromEn = (text) => toOtherScripts(text, "en", opts);
    const hiTitle = fromEn(title).hi, hiBody = fromEn(body).hi;
    const taTitle = fromEn(title).ta, taBody = fromEn(body).ta;
    const south = toSouthernScripts({devanagari: hiBody}), southT = toSouthernScripts({devanagari: hiTitle});
    const all = {
        hi: {title: hiTitle, content: hiBody},
        ta: {title: taTitle, content: taBody},
        te: {title: southT.te, content: south.te},
        ml: {title: southT.ml, content: south.ml},
    };
    return Object.fromEntries(missing.map((l) => [l, all[l]]));
}

// ---------------------------------------------------------------- one text

async function buildText(text, categories, apiKey) {
    const cat = categories[text.c].n;
    const [category, subcategory, deity] = PLACE[cat];

    const pdfs = {};
    for (const [langIndex, id] of text.p) {
        const lang = SITE_LANG[langIndex];
        if (!lang || pdfs[lang]) continue; // Kannada is not used
        const pdf = await readPdf(id);
        if (pdf.body) pdfs[lang] = {...pdf, id};
    }
    if (!Object.keys(pdfs).length) return null;

    const native = Object.fromEntries(Object.entries(pdfs).filter(([l]) => l !== "en"));
    const reference = {};
    for (const l of ["ta", "te", "ml", "hi"]) if (native[l]) reference[l] = {title: native[l].title, content: native[l].body};
    const hint = native.ta ? "Tamil" : native.te ? "Telugu" : native.ml ? "Malayalam" : native.hi ? "Sanskrit" : "unknown; judge from the words";

    // The "English" version is the romanized lyrics; when the site has none, it is made from a native one.
    const base = pdfs.en ? {title: text.t, body: pdfs.en.body} : null;
    const result = {
        siteIds: Object.fromEntries(Object.entries(pdfs).map(([l, p]) => [l, p.id])),
        category,
        subcategory,
        title: text.t,
        deity: deity.en,
        source: SOURCE.en,
        translations: {},
    };
    const methods = {};

    let en = base;
    if (!en) {
        const first = Object.values(reference)[0];
        const first_lang = Object.keys(reference)[0];
        const made = await transliterate(apiKey, {title: first.title, body: first.content, reference: {}}, ["en"], hint)
            .catch(() => ({}));
        if (!made.en) {
            const lines = (first.content || "").split("\n").filter((l) => l.trim()).length;
            console.warn(`  ! ${text.t}: could not make English lyrics from ${first_lang} (${lines} lines), skipped`);
            return null;
        }
        en = {title: text.t, body: made.en.content};
        methods.en = "ai";
    }
    result.content = en.body;

    for (const l of Object.keys(native)) {
        result.translations[l] = {title: native[l].title || text.t, content: native[l].body};
        methods[l] = "site";
    }

    const missing = ["ta", "hi", "te", "ml"].filter((l) => !result.translations[l]);
    if (missing.length) {
        const made = apiKey ? await transliterate(apiKey, {title: text.t, body: en.body, reference}, missing, hint) : {};
        const rest = missing.filter((l) => !made[l]);
        const fb = rest.length ? fallbackScripts(text.t, en.body, rest, cat !== "Ayyappa") : {};
        for (const l of missing) {
            result.translations[l] = made[l] || fb[l];
            methods[l] = made[l] ? "ai" : "rules";
        }
    }

    // Notes in every language, from the lyrics.
    let meta = null;
    try {
        meta = await deepseek(apiKey, META_SYSTEM, `Title: ${text.t}\nDeity or theme: ${deity.en}\nLyrics:\n${en.body.slice(0, 3500)}`, 4000);
    } catch (err) {
        if (err.fatal) throw err;
    }
    const pick = (field, l) => (typeof meta?.[field]?.[l] === "string" ? meta[field][l].trim() : "");
    result.short_description = pick("short_description", "en") || `A devotional song to ${deity.en}.`;
    result.meaning = pick("meaning", "en") || "";
    for (const l of ["ta", "hi", "te", "ml"]) {
        const t = result.translations[l];
        t.deity = deity[l];
        t.source = SOURCE[l];
        t.short_description = pick("short_description", l);
        t.meaning = pick("meaning", l);
    }
    result.methods = methods;
    return result;
}

// ---------------------------------------------------------------- main

async function main() {
    fs.mkdirSync(CACHE, {recursive: true});
    const apiKey =
        (process.env.DEEPSEEK_API_KEY || "").trim() ||
        (await pool.query("SELECT deepseek_api_key FROM settings WHERE id = 1")).rows[0]?.deepseek_api_key;
    if (!apiKey) throw new Error("No DeepSeek key in backend/.env or in Settings.");

    const indexFile = path.join(CACHE, "index.html");
    await download(`${SITE}/bhajans/`, indexFile);
    const html = fs.readFileSync(indexFile, "utf8");
    const data = JSON.parse(html.match(/<script id="pubs-data" type="application\/json">(.*?)<\/script>/s)[1]);
    const texts = data.texts.filter((t) => t.p.length).slice(0, LIMIT);
    console.log(`${texts.length} texts to build (cache: ${CACHE})`);

    const doneFile = path.join(CACHE, "built.json");
    const done = fs.existsSync(doneFile) ? JSON.parse(fs.readFileSync(doneFile, "utf8")) : {};
    const queue = texts.filter((t) => !done[t.t]);
    let finished = 0;

    const worker = async () => {
        while (queue.length) {
            const text = queue.shift();
            try {
                done[text.t] = (await buildText(text, data.categories, apiKey)) || {skipped: true};
            } catch (err) {
                if (err.fatal) throw err;
                console.warn(`  ! ${text.t}: ${err.message}`);
                continue;
            }
            fs.writeFileSync(doneFile, JSON.stringify(done));
            console.log(`[${++finished}/${finished + queue.length}] ${text.t} ${JSON.stringify(done[text.t].methods || {})}`);
        }
    };
    await Promise.all(Array.from({length: WORKERS}, worker));

    const items = texts.map((t) => done[t.t]).filter((x) => x && !x.skipped);
    fs.mkdirSync(path.dirname(OUT), {recursive: true});
    fs.writeFileSync(OUT, JSON.stringify({subcategoryNames: SUB_NAMES, items}, null, 1));
    console.log(`wrote ${items.length} items to ${path.relative(process.cwd(), OUT)}`);
    const tally = {};
    for (const i of items) for (const [l, m] of Object.entries(i.methods)) tally[`${l}:${m}`] = (tally[`${l}:${m}`] || 0) + 1;
    console.log("how each language was made:", tally);
}

main()
    .catch((err) => {
        console.error("build:bhajans failed:", err.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
