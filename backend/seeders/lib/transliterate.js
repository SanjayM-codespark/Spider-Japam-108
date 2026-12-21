/**
 * Rewrites a reading in another script: the same words, not a translation.
 *
 * Everything goes through Devanagari. Tamil and English-lettered text are first
 * turned into Devanagari, which is then written out as Tamil or English letters.
 *
 * Tamil script does not record voicing (one letter serves ka and ga), and plain
 * English lettering does not record long vowels (one "a" serves a and aa). Both
 * are worked out by rule, with a word list for the common words, so converted
 * text can still contain mistakes that an admin has to correct.
 */

const words = require("./transliterationWords");

const VIRAMA = "्";

// ---------------------------------------------------------------------------
// English letters -> Devanagari
// ---------------------------------------------------------------------------

const ROMAN_CONSONANTS = {
    ksh: "क्ष", chh: "छ", jny: "ज्ञ", shr: "श्र",
    kh: "ख", gh: "घ", ch: "च", jh: "झ", th: "थ", dh: "ध", ph: "फ", bh: "भ", sh: "श", gy: "ज्ञ",
    k: "क", g: "ग", j: "ज", t: "त", d: "द", n: "न", p: "प", b: "ब", m: "म", y: "य", r: "र",
    l: "ल", v: "व", w: "व", s: "स", h: "ह", f: "फ", z: "ज", q: "क", c: "च", x: "क्स",
};

// [on its own, after a consonant]
const ROMAN_VOWELS = {
    aa: ["आ", "ा"], ai: ["ऐ", "ै"], au: ["औ", "ौ"], ee: ["ई", "ी"], ii: ["ई", "ी"],
    oo: ["ऊ", "ू"], uu: ["ऊ", "ू"], a: ["अ", ""], i: ["इ", "ि"], u: ["उ", "ु"],
    e: ["ए", "े"], o: ["ओ", "ो"],
};

const byLength = (table) => Object.keys(table).sort((a, b) => b.length - a.length);
const CONSONANT_KEYS = byLength(ROMAN_CONSONANTS);
const VOWEL_KEYS = byLength(ROMAN_VOWELS);

const spellRomanWord = (word, sanskrit) => {
    let out = "";
    let i = 0;
    let afterConsonant = false;
    while (i < word.length) {
        const consonant = CONSONANT_KEYS.find((key) => word.startsWith(key, i));
        if (consonant) {
            if (afterConsonant) out += VIRAMA;
            out += ROMAN_CONSONANTS[consonant];
            afterConsonant = true;
            i += consonant.length;
            continue;
        }
        const vowel = VOWEL_KEYS.find((key) => word.startsWith(key, i));
        if (!vowel) {
            out += word[i];
            afterConsonant = false;
            i += 1;
            continue;
        }
        // A long final vowel is written short in English: "Devi", "Arati".
        const last = i + vowel.length === word.length;
        let signs = ROMAN_VOWELS[vowel];
        if (last && vowel === "i" && word.length > 2) signs = ROMAN_VOWELS.ee;
        out += signs[afterConsonant ? 1 : 0];
        afterConsonant = false;
        i += vowel.length;
    }
    // Sanskrit closes a final consonant; Hindi leaves it bare ("राम").
    if (afterConsonant && sanskrit && /[mtdkn]$/.test(word)) out += VIRAMA;
    return out;
};

const romanWord = (raw, sanskrit) => {
    const word = raw.toLowerCase().replace(/['’]/g, "");
    if (words[word]) return words[word];
    if (word.length > 3 && /ah$/.test(word)) return `${spellRomanWord(word.slice(0, -1), false)}ः`;
    if (word.length > 3 && /uh$/.test(word)) return `${spellRomanWord(word.slice(0, -1), false)}ः`;
    // "Keshavaya", "Ganeshaya": the dative ending has a long first a.
    if (word.length > 5 && /aya$/.test(word)) {
        return `${spellRomanWord(word.slice(0, -3), false).replace(new RegExp(`${VIRAMA}$`), "")}ाय`;
    }
    return spellRomanWord(word, sanskrit);
};

const romanToDevanagari = (text, { sanskrit = true } = {}) =>
    text.replace(/[A-Za-z]+(?:['’][A-Za-z]+)*/g, (word) => romanWord(word, sanskrit));

// ---------------------------------------------------------------------------
// Tamil -> Devanagari
// ---------------------------------------------------------------------------

// Letters whose sound depends on their place: [hard, soft].
const TAMIL_STOPS = { "க": ["क", "ग"], "ச": ["च", "स"], "ட": ["ट", "ड"], "த": ["त", "द"], "ப": ["प", "ब"] };
const TAMIL_CONSONANTS = {
    "ங": "ङ", "ஞ": "ञ", "ண": "ण", "ந": "न", "ன": "न", "ம": "म", "ய": "य", "ர": "र", "ற": "र",
    "ல": "ल", "ள": "ळ", "ழ": "ऴ", "வ": "व", "ஜ": "ज", "ஷ": "ष", "ஸ": "स", "ஹ": "ह", "ஶ": "श",
};
const TAMIL_NASALS = { "ங": "க", "ஞ": "ச", "ண": "ட", "ந": "த", "ம": "ப", "ன": "ற" };
const TAMIL_VOWELS = {
    "அ": "अ", "ஆ": "आ", "இ": "इ", "ஈ": "ई", "உ": "उ", "ஊ": "ऊ", "எ": "ए", "ஏ": "ए", "ஐ": "ऐ",
    "ஒ": "ओ", "ஓ": "ओ", "ஔ": "औ", "ஃ": "ः",
};
const TAMIL_SIGNS = {
    "ா": "ा", "ி": "ि", "ீ": "ी", "ு": "ु", "ூ": "ू", "ெ": "े", "ே": "े", "ை": "ै", "ொ": "ो",
    "ோ": "ो", "ௌ": "ौ", "்": VIRAMA,
};

const isTamil = (char) => char >= "஀" && char <= "௿";

// Used for Malayalam and Telugu, which write the short e and o that Hindi does not.
const SHORT_VOWELS = { "எ": "ऎ", "ஒ": "ऒ", "ெ": "ॆ", "ொ": "ॊ" };

const tamilToDevanagari = (text, { shortVowels = false } = {}) => {
    const chars = [...text.normalize("NFC")];
    let out = "";
    for (let i = 0; i < chars.length; i += 1) {
        const char = chars[i];
        // ஸ்ரீ is one sign for "shri".
        if (char === "ஸ" && chars[i + 1] === "்" && chars[i + 2] === "ர" && chars[i + 3] === "ீ") {
            out += "श्री";
            i += 3;
            continue;
        }
        // ற்ற is said "tr" and ன்ற "ndr": போற்றி is "potri".
        if ((char === "ற" || char === "ன") && chars[i + 1] === "\u0BCD" && chars[i + 2] === "ற") {
            out += char === "ற" ? "ट्र" : "न्द्र";
            i += 2;
            continue;
        }
        if (TAMIL_STOPS[char]) {
            const [hard, soft] = TAMIL_STOPS[char];
            const before = chars[i - 1];
            const virama = before === "்";
            const consonant = virama ? chars[i - 2] : null;
            const atStart = !before || !isTamil(before);
            const doubledNext = chars[i + 1] === "்" && chars[i + 2] === char;
            const doubled = virama && consonant === char;
            const afterNasal = virama && TAMIL_NASALS[consonant] === char;
            let sound = soft;
            if (atStart || doubled || doubledNext || chars[i + 1] === "்") sound = hard;
            // Initial ச is read as sa, and க்ஷ keeps its k.
            if (char === "ச" && !doubled && !doubledNext && !afterNasal) sound = "स";
            if (afterNasal) sound = char === "ச" ? "ज" : soft;
            if (virama && !doubled && !afterNasal) sound = char === "ச" ? "च" : hard;
            out += sound;
        } else {
            out += (shortVowels && SHORT_VOWELS[char]) || TAMIL_CONSONANTS[char] || TAMIL_VOWELS[char] || TAMIL_SIGNS[char] || char;
        }
    }
    // ஓம் is written with its own sign in Devanagari.
    return out.replace(/(^|[^ऀ-ॿ])ओम्(?![ऀ-ॿ])/g, "$1ॐ");
};

// ---------------------------------------------------------------------------
// Devanagari -> Tamil and English letters
// ---------------------------------------------------------------------------

const DEVA_CONSONANTS = {
    "क": ["க", "k"], "ख": ["க", "kh"], "ग": ["க", "g"], "घ": ["க", "gh"], "ङ": ["ங", "n"],
    "च": ["ச", "ch"], "छ": ["ச", "chh"], "ज": ["ஜ", "j"], "झ": ["ஜ", "jh"], "ञ": ["ஞ", "n"],
    "ट": ["ட", "t"], "ठ": ["ட", "th"], "ड": ["ட", "d"], "ढ": ["ட", "dh"], "ण": ["ண", "n"],
    "त": ["த", "t"], "थ": ["த", "th"], "द": ["த", "d"], "ध": ["த", "dh"], "न": ["ன", "n"],
    "प": ["ப", "p"], "फ": ["ப", "ph"], "ब": ["ப", "b"], "भ": ["ப", "bh"], "म": ["ம", "m"],
    "य": ["ய", "y"], "र": ["ர", "r"], "ल": ["ல", "l"], "व": ["வ", "v"], "श": ["ச", "sh"],
    "ष": ["ஷ", "sh"], "स": ["ஸ", "s"], "ह": ["ஹ", "h"], "ळ": ["ள", "l"], "ऴ": ["ழ", "zh"],
};
// [Tamil on its own, Tamil sign, English]
const DEVA_VOWELS = {
    "अ": ["அ", "", "a"], "आ": ["ஆ", "ா", "aa"], "इ": ["இ", "ி", "i"], "ई": ["ஈ", "ீ", "ee"],
    "उ": ["உ", "ு", "u"], "ऊ": ["ஊ", "ூ", "oo"], "ऋ": ["ரு", "்ரு", "ri"], "ए": ["ஏ", "ே", "e"],
    "ऐ": ["ஐ", "ை", "ai"], "ओ": ["ஓ", "ோ", "o"], "औ": ["ஔ", "ௌ", "au"],
};
const DEVA_SIGNS = {
    "ा": "आ", "ि": "इ", "ी": "ई", "ु": "उ", "ू": "ऊ", "ृ": "ऋ", "े": "ए", "ै": "ऐ", "ो": "ओ", "ौ": "औ",
};

const isDevanagariLetter = (char) => !!char && char >= "ँ" && char <= "्";

const fromDevanagari = (text, tamil) => {
    // NFC keeps ऴ as one letter.
    const chars = [...text.normalize("NFC").replace(/\u093C/g, "")];
    let out = "";
    for (let i = 0; i < chars.length; i += 1) {
        const char = chars[i];
        const next = chars[i + 1];
        if (DEVA_CONSONANTS[char]) {
            let letter = DEVA_CONSONANTS[char][tamil ? 0 : 1];
            // Tamil starts words with ந and uses it before த; ன elsewhere.
            if (tamil && char === "न" && (!isDevanagariLetter(chars[i - 1]) || (next === VIRAMA && "तथदध".includes(chars[i + 2])))) {
                letter = "ந";
            }
            out += letter;
            if (next === VIRAMA) {
                if (tamil) out += "்";
                i += 1;
            } else if (DEVA_SIGNS[next]) {
                out += DEVA_VOWELS[DEVA_SIGNS[next]][tamil ? 1 : 2];
                i += 1;
            } else if (!tamil) {
                // Hindi drops a word's last "a": "राम" is "Ram".
                out += "a";
            }
        } else if (DEVA_VOWELS[char]) {
            out += DEVA_VOWELS[char][tamil ? 0 : 2];
        } else if (char === "ॐ") {
            out += tamil ? "ஓம்" : "Om";
        } else if (char === "ः") {
            out += tamil ? "ஹ" : "h";
        } else if (char === "ं" || char === "ँ") {
            if (tamil) out += next && "कखगघ".includes(next) ? "ங்" : next && "तथदध".includes(next) ? "ந்" : "ம்";
            else out += next && "पफबभम".includes(next) ? "m" : next && isDevanagariLetter(next) ? "n" : "m";
        } else if (char === "।" || char === "॥") {
            out += ".";
        } else if (char >= "०" && char <= "९") {
            out += String(char.charCodeAt(0) - 0x0966);
        } else if (char !== "ऽ" && char !== VIRAMA && !DEVA_SIGNS[char]) {
            // A vowel sign with no consonant before it is a typing slip; dropped.
            out += char;
        }
    }
    return out;
};

const devanagariToTamil = (text) => fromDevanagari(text, true);

/** English letters, each line starting with a capital as readers expect. */
const devanagariToRoman = (text) =>
    fromDevanagari(text, false).replace(/(^|\n|\(|\s)([a-z])/g, (_, lead, letter) => lead + letter.toUpperCase());

// ---------------------------------------------------------------------------

/** The language a text is written in, going by its script. */
const detectLanguage = (text) => {
    const count = (pattern) => (text.match(pattern) || []).length;
    const ta = count(/[஀-௿]/g);
    const hi = count(/[ऀ-ॿ]/g);
    const en = count(/[A-Za-z]/g);
    if (ta > hi && ta > en) return "ta";
    return hi > en ? "hi" : "en";
};

/**
 * `text` written in `from`, rewritten in each of the other two languages, as
 * {ta: "...", hi: "..."}. `sanskrit` is false for Hindi bhajans, which end
 * words differently.
 */
const toOtherScripts = (text, from, options) => {
    const value = text || "";
    const devanagari = from === "ta" ? tamilToDevanagari(value)
        : from === "en" ? romanToDevanagari(value, options)
            : value;
    const all = { hi: devanagari, ta: devanagariToTamil(devanagari), en: devanagariToRoman(devanagari) };
    delete all[from];
    return all;
};

// ---------------------------------------------------------------------------
// Devanagari -> Malayalam and Telugu
// ---------------------------------------------------------------------------

// The Indic blocks of Unicode are laid out alike, so a letter is found at the
// same place in each. These are the offsets from Devanagari.
const BLOCK = { te: 0x300, ml: 0x400 };

/** Letters the other script has no equivalent for, or writes another way. */
const SUBSTITUTES = { "ऩ": "न", "ॅ": "े", "ॉ": "ो", "ऍ": "ए", "ऑ": "ओ" };

// A Malayalam consonant that ends a word has its own closed form.
const CHILLU = { "ന": "ൻ", "ര": "ർ", "ല": "ൽ", "ള": "ൾ", "ണ": "ൺ" };

/** Devanagari text written in Malayalam ("ml") or Telugu ("te") letters. */
const fromDevanagariTo = (text, to) => {
    let out = "";
    for (const raw of (text || "").normalize("NFC").replace(/़/g, "")) {
        const char = SUBSTITUTES[raw] || raw;
        const code = char.codePointAt(0);
        if (char === "ॐ") out += to === "te" ? "ఓం" : "ഓം";
        else if (char === "।" || char === "॥") out += ".";
        else if (code >= 0x0966 && code <= 0x096f) out += String(code - 0x0966);
        // Telugu's own ఴ is missing from most fonts.
        else if (char === "ऴ" && to === "te") out += "ళ";
        else if (code >= 0x0901 && code <= 0x0963) out += String.fromCodePoint(code + BLOCK[to]);
        else out += char;
    }
    if (to === "ml") {
        out = out.replace(/([നരലളണ])്(?![ഀ-ൿ‌‍])/g, (_, letter) => CHILLU[letter]);
    }
    return out;
};

/**
 * A reading's title or text in Malayalam and Telugu letters, as {ml, te}.
 * `tamil` is given for a reading written in Tamil, `devanagari` otherwise.
 */
const toSouthernScripts = ({ tamil, devanagari }) => {
    const source = tamil ? tamilToDevanagari(tamil, { shortVowels: true }) : devanagari || "";
    let ml = fromDevanagariTo(source, "ml");
    // Malayalam spells Tamil's ற்ற and ன்ற its own way.
    if (tamil) ml = ml.replace(/ട്ര/g, "റ്റ").replace(/ന്ദ്ര/g, "ന്റ");
    return { ml, te: fromDevanagariTo(source, "te") };
};

module.exports = { detectLanguage, toOtherScripts, toSouthernScripts };
