const item = (title, deity, short_description, content, meaning, source) => ({
    title, deity, short_description, content, meaning, source,
});

module.exports = {
    name: "Mantras",
    description: "Mantras for daily japa and meditation.",
    subcategories: [
        {
            name: "Morning Mantras",
            description: "Mantras to begin the day with light, purity and gratitude.",
            items: [
                item(
                    "Gayatri Mantra",
                    "Savitr",
                    "A sacred Vedic mantra seeking divine illumination and wisdom.",
                    `Om Bhur Bhuvah Svah
Tat Savitur Varenyam
Bhargo Devasya Dhimahi
Dhiyo Yo Nah Prachodayat`,
                    "We meditate upon the divine radiance of Savitr. May that divine light inspire and guide our intellect.",
                    "Rigveda 3.62.10",
                ),
                item(
                    "Surya Namaskara Mantras",
                    "Surya",
                    "The twelve names of the Sun recited with each round of Surya Namaskara.",
                    `Om Mitraya Namah
Om Ravaye Namah
Om Suryaya Namah
Om Bhanave Namah
Om Khagaya Namah
Om Pushne Namah
Om Hiranyagarbhaya Namah
Om Marichaye Namah
Om Adityaya Namah
Om Savitre Namah
Om Arkaya Namah
Om Bhaskaraya Namah`,
                    "Each name honours a different aspect of the Sun: the friend, the shining one, the nourisher, the golden-wombed source of life, the ray, the impeller and the maker of light. Repeating them greets the rising Sun with gratitude and brings vitality to body and mind.",
                    "Traditional Surya Namaskara mantras",
                ),
                item(
                    "Surya Arghya Mantra",
                    "Surya",
                    "The verse recited while offering water to the rising Sun.",
                    `Om Ehi Surya Sahasramsho
Tejorashe Jagatpate
Anukampaya Mam Bhaktya
Grihanarghyam Divakara`,
                    "O thousand-rayed Sun, mass of radiance and lord of the world, come. Out of compassion for me, accept this offering of water offered with devotion, O maker of the day.",
                    "Traditional devotional prayer",
                ),
                item(
                    "Brahma Murari Suprabhata Shloka",
                    "Navagraha",
                    "A traditional morning verse invoking the Trimurti and the nine planetary deities for an auspicious dawn.",
                    `Brahma Murari Tripurantakari
Bhanuh Shashi Bhumisuto Budhashcha
Gurushcha Shukrah Shani Rahu Ketavah
Kurvantu Sarve Mama Suprabhatam`,
                    "May Brahma, Murari (Vishnu) and the destroyer of Tripura (Shiva), together with the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu, all grant me a blessed and auspicious morning.",
                    "Traditional morning prayer",
                ),
                item(
                    "Achamana Mantras",
                    "Vishnu",
                    "The three names of Vishnu recited while sipping water to purify oneself before prayer.",
                    `Om Keshavaya Svaha
Om Narayanaya Svaha
Om Madhavaya Svaha
Om Govindaya Namah
Om Vishnave Namah`,
                    "Sipping water while calling upon Keshava, Narayana and Madhava purifies the body, speech and mind so that one may begin worship in a clean and quiet state.",
                    "Traditional Sandhyavandana practice",
                ),
            ],
        },
        {
            name: "Peace Mantras",
            description: "Shanti mantras that invite peace within and around us.",
            items: [
                item(
                    "Sahana Vavatu Shanti Mantra",
                    "Universal Prayer",
                    "An Upanishadic peace prayer for teacher and student to learn and work together in harmony.",
                    `Om Saha Navavatu
Saha Nau Bhunaktu
Saha Viryam Karavavahai
Tejasvi Navadhitamastu Ma Vidvishavahai
Om Shantih Shantih Shantih`,
                    "May the Divine protect us both. May we be nourished together. May we work together with great energy. May our study be illuminating and may we never quarrel. Om, peace, peace, peace.",
                    "Taittiriya Upanishad 2.2.2; Katha Upanishad (Shanti Patha)",
                ),
                item(
                    "Asato Ma Sadgamaya",
                    "Universal Prayer",
                    "A prayer to be led from untruth to truth, darkness to light and death to immortality.",
                    `Om Asato Ma Sad Gamaya
Tamaso Ma Jyotir Gamaya
Mrityor Ma Amritam Gamaya
Om Shantih Shantih Shantih`,
                    "Lead me from the unreal to the real, from darkness to light, from death to immortality. It is a prayer for inner awakening and the end of ignorance.",
                    "Brihadaranyaka Upanishad 1.3.28",
                ),
                item(
                    "Purnamadah Purnamidam",
                    "Brahman",
                    "The Shanti Patha that declares the wholeness of the Infinite.",
                    `Om Purnamadah Purnamidam
Purnat Purnamudachyate
Purnasya Purnamadaya
Purnamevavashishyate
Om Shantih Shantih Shantih`,
                    "That is whole and this is whole. From the whole the whole emerges, and when the whole is taken from the whole, the whole alone remains. It reminds us that the Infinite is never diminished.",
                    "Isha Upanishad (Shanti Patha); Brihadaranyaka Upanishad 5.1.1",
                ),
                item(
                    "Dyauh Shantir Antariksham Shantih",
                    "Universal Prayer",
                    "A Vedic prayer for peace in every realm of nature and every aspect of life.",
                    `Om Dyauh Shantir Antariksham Shantih
Prithivi Shantir Apah Shantir Oshadhayah Shantih
Vanaspatayah Shantir Vishve Devah Shantir Brahma Shantih
Sarvam Shantih Shantireva Shantih Sa Ma Shantiredhi
Om Shantih Shantih Shantih`,
                    "May there be peace in the heavens, the sky, the earth, the waters, the plants, the trees, all the gods and Brahman. May peace pervade everything, and may that peace come to me.",
                    "Shukla Yajurveda 36.17",
                ),
                item(
                    "Sarve Bhavantu Sukhinah",
                    "Universal Prayer",
                    "A timeless prayer for the happiness and health of all beings.",
                    `Om Sarve Bhavantu Sukhinah
Sarve Santu Niramayah
Sarve Bhadrani Pashyantu
Ma Kashchid Duhkhabhag Bhavet
Om Shantih Shantih Shantih`,
                    "May all be happy. May all be free from illness. May all see what is auspicious. May no one suffer. It widens the heart to wish well for the whole world.",
                    "Traditional Shanti prayer",
                ),
            ],
        },
        {
            name: "Meditation Mantras",
            description: "Mantras used to steady the mind in japa and dhyana.",
            items: [
                item(
                    "Om (Pranava Mantra)",
                    "Brahman",
                    "The primordial sound, the root of all mantras and the heart of meditation.",
                    `Om`,
                    "Om is the sound of the Absolute. The Mandukya Upanishad describes it as all that is past, present and future. Chanting it slowly, with a long closing hum, brings the mind to stillness.",
                    "Mandukya Upanishad 1; Katha Upanishad 1.2.15-17",
                ),
                item(
                    "Om Namah Shivaya",
                    "Shiva",
                    "The five-syllable Panchakshari mantra of Lord Shiva.",
                    `Om Namah Shivaya`,
                    "I bow to Shiva, the auspicious one. The five syllables Na-Mah-Shi-Va-Ya are said to stand for the five elements, and chanting them turns the mind toward the Self.",
                    "Panchakshari mantra; Shri Rudram, Taittiriya Samhita 4.5.8",
                ),
                item(
                    "Hare Krishna Maha Mantra",
                    "Krishna and Rama",
                    "The sixteen-word mahamantra of the Name, widely used for japa and kirtan.",
                    `Hare Krishna Hare Krishna
Krishna Krishna Hare Hare
Hare Rama Hare Rama
Rama Rama Hare Hare`,
                    "It calls upon Hari, Krishna and Rama, the names of the Lord. The Kali-Santarana Upanishad teaches that chanting these names frees one from the burdens of the present age.",
                    "Kali-Santarana Upanishad",
                ),
                item(
                    "So'ham Mantra",
                    "Brahman",
                    "A natural breath mantra, 'So' on the inhale and 'Ham' on the exhale.",
                    `So'ham`,
                    "So'ham means 'I am That'. It joins the rhythm of the breath to the thought that the individual self is not different from the Supreme, and it is used for silent seated meditation.",
                    "Isha Upanishad 16 (so'ham asmi)",
                ),
                item(
                    "Om Tat Sat",
                    "Brahman",
                    "The threefold designation of Brahman, used to consecrate every act.",
                    `Om Tat Sad Iti Nirdesho
Brahmanas Trividhah Smritah
Brahmanas Tena Vedashcha
Yajnashcha Vihitah Pura`,
                    "'Om Tat Sat' is the threefold name of the Supreme. By it the Brahmanas, the Vedas and the sacrifices were ordained in the beginning. Saying it dedicates one's action to the Divine.",
                    "Bhagavad Gita 17.23",
                ),
            ],
        },
        {
            name: "Protection Mantras",
            description: "Mantras for fearlessness and divine protection.",
            items: [
                item(
                    "Mahamrityunjaya Mantra",
                    "Shiva",
                    "The great mantra of Shiva as conqueror of death, chanted for protection and long life.",
                    `Om Tryambakam Yajamahe
Sugandhim Pushtivardhanam
Urvarukamiva Bandhanan
Mrityor Mukshiya Mamritat`,
                    "We worship the three-eyed Lord, fragrant and nourishing to all. As a ripe cucumber is freed from its vine, may He free us from death and bondage, and grant us immortality.",
                    "Rigveda 7.59.12; Yajurveda",
                ),
                item(
                    "Narasimha Protection Mantra",
                    "Narasimha",
                    "A mantra to the fierce and gracious form of Vishnu who protects devotees from fear.",
                    `Ugram Viram Maha-Vishnum
Jvalantam Sarvato Mukham
Nrisimham Bhishanam Bhadram
Mrityu-Mrityum Namamyaham`,
                    "I bow to Narasimha, fierce and heroic, the great Vishnu blazing in every direction, terrible yet auspicious, the death of death itself. He is remembered by devotees for protection from fear.",
                    "Traditional Narasimha mantra",
                ),
                item(
                    "Manojavam Hanuman Mantra",
                    "Hanuman",
                    "A verse of surrender to Hanuman, swift as thought, for strength and protection.",
                    `Manojavam Maruta-Tulya-Vegam
Jitendriyam Buddhimatam Varishtham
Vatatmajam Vanarayutha-Mukhyam
Shri-Rama-Dutam Sharanam Prapadye`,
                    "I take refuge in the messenger of Shri Rama, swift as the mind and equal to the wind, master of the senses, foremost among the wise, son of the Wind God and chief of the vanara army.",
                    "Traditional Hanuman prayer",
                ),
                item(
                    "Sharanagata Dinarta Devi Mantra",
                    "Durga",
                    "A verse from the Devi Mahatmya seeking the Goddess's shelter in distress.",
                    `Sharanagata-Dinarta-Paritrana-Parayane
Sarvasyartihare Devi Narayani Namo'stu Te`,
                    "O Narayani, you are devoted to protecting those who have taken refuge in you and those who are suffering. O Devi, remover of everyone's distress, I bow to you.",
                    "Devi Mahatmya (Durga Saptashati), Chapter 11 (Narayani Stuti)",
                ),
                item(
                    "Durga Beeja Mantra",
                    "Durga",
                    "A short seed mantra for invoking the protective strength of Durga.",
                    `Om Dum Durgayai Namah`,
                    "'Dum' is the seed sound of Durga. Chanting it with the salutation invokes the Mother's protection against fear, obstacles and hostile forces.",
                    "Traditional bija mantra",
                ),
            ],
        },
        {
            name: "Devotional Mantras",
            description: "Name-mantras of the deities for loving remembrance.",
            items: [
                item(
                    "Om Namo Bhagavate Vasudevaya",
                    "Vishnu",
                    "The twelve-syllable Dvadashakshari mantra of Lord Vishnu.",
                    `Om Namo Bhagavate Vasudevaya`,
                    "I bow to Lord Vasudeva, the all-pervading Divine. It is the mantra through which the child Dhruva worshipped Vishnu in the forest, and it is chanted for devotion and surrender.",
                    "Bhagavata Purana, Canto 4 (Dhruva's worship)",
                ),
                item(
                    "Om Namo Narayanaya",
                    "Vishnu",
                    "The eight-syllable Ashtakshari mantra of Narayana.",
                    `Om Namo Narayanaya`,
                    "I bow to Narayana, the refuge of all beings. The Narayana Upanishad praises this mantra as a means to liberation, and it is a favourite mantra for japa.",
                    "Ashtakshari mantra; Narayana Upanishad",
                ),
                item(
                    "Shri Rama Jaya Rama",
                    "Rama",
                    "The Rama Taraka nama mantra, a devotional chant of victory to Rama.",
                    `Shri Rama Jaya Rama Jaya Jaya Rama`,
                    "Glory to Shri Rama. This simple chant of the name of Rama is repeated by devotees as a means of crossing the ocean of worldly life.",
                    "Traditional Rama nama mantra",
                ),
                item(
                    "Om Gam Ganapataye Namah",
                    "Ganesha",
                    "The Ganapati mantra with the seed syllable 'Gam', for removing obstacles.",
                    `Om Gam Ganapataye Namah`,
                    "I bow to Ganapati. The seed sound 'Gam' is the sound of Ganesha, and the mantra is chanted at the start of any undertaking to clear its path.",
                    "Traditional; seed syllable described in Ganapati Atharvashirsha",
                ),
                item(
                    "Om Shreem Mahalakshmyai Namah",
                    "Lakshmi",
                    "A short mantra to Mahalakshmi for prosperity and grace.",
                    `Om Shreem Mahalakshmyai Namah`,
                    "I bow to Mahalakshmi. 'Shreem' is the seed sound of Lakshmi, associated with wealth in the widest sense: well-being, beauty and grace.",
                    "Traditional bija mantra",
                ),
            ],
        },
        {
            name: "Healing and Well-being Mantras",
            description: "Mantras for health, harmony and a long, healthy life.",
            items: [
                item(
                    "Dhanvantari Mantra",
                    "Dhanvantari",
                    "A mantra to Dhanvantari, the divine physician, for relief from illness.",
                    `Om Namo Bhagavate Vasudevaya
Dhanvantaraye Amritakalasha-Hastaya
Sarvamaya-Vinashanaya
Trailokya-Nathaya Shri Maha-Vishnave Namah`,
                    "I bow to Lord Vasudeva in the form of Dhanvantari, who holds the pot of nectar, destroys every disease and is the lord of the three worlds.",
                    "Traditional Dhanvantari mantra",
                ),
                item(
                    "Achyutananta Govinda Aushadha Mantra",
                    "Vishnu",
                    "A verse that calls on three names of Vishnu as medicine for all ailments.",
                    `Achyutananta Govinda
Namochcharana Bheshajat
Nashyanti Sakala Rogah
Satyam Satyam Vadamyaham`,
                    "By uttering the names Achyuta, Ananta and Govinda, which act as medicine, all diseases are destroyed. Truly, truly I say so. It is recited with faith for health.",
                    "Traditional devotional prayer",
                ),
                item(
                    "Bhadram Karnebhih Shrinuyama",
                    "Universal Prayer",
                    "A Vedic prayer for auspicious hearing, seeing and a healthy life in service of the Divine.",
                    `Om Bhadram Karnebhih Shrinuyama Devah
Bhadram Pashyemakshabhir Yajatrah
Sthirair Angais Tushtuvamsas Tanubhir
Vyashema Devahitam Yadayuh
Om Shantih Shantih Shantih`,
                    "O gods, may we hear what is auspicious with our ears and see what is auspicious with our eyes. With strong limbs and healthy bodies, may we live our allotted life in praise of the Divine.",
                    "Rigveda 1.89.8",
                ),
                item(
                    "Svasti Na Indro Vriddhashravah",
                    "Indra, Pusha, Garuda and Brihaspati",
                    "The Vedic Svasti mantra praying for well-being from the gods.",
                    `Om Svasti Na Indro Vriddhashravah
Svasti Nah Pusha Vishvavedah
Svasti Nastarkshyo Arishtanemih
Svasti No Brihaspatir Dadhatu
Om Shantih Shantih Shantih`,
                    "May Indra, of ancient fame, grant us well-being. May Pusha, who knows all, grant us well-being. May Tarkshya, who protects us from harm, and Brihaspati grant us well-being.",
                    "Rigveda 1.89.6",
                ),
                item(
                    "Tacchakshur Devahitam",
                    "Surya",
                    "A Vedic prayer to the Sun for good eyesight and a healthy life of a hundred years.",
                    `Om Tacchakshur Devahitam Purastach
Chhukram Uccharat
Pashyema Sharadah Shatam
Jivema Sharadah Shatam
Shrinuyama Sharadah Shatam`,
                    "May that eye, set by the gods and shining in the east, rise for us. May we see for a hundred autumns, live for a hundred autumns and hear for a hundred autumns.",
                    "Shukla Yajurveda 36.24",
                ),
            ],
        },
    ],
};
