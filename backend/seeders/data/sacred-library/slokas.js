const item = (title, deity, short_description, content, meaning, source) => ({
    title, deity, short_description, content, meaning, source,
});

module.exports = {
    name: "Slokas",
    description: "Sanskrit slokas for daily life, learning and prayer.",
    subcategories: [
        {
            name: "Morning Slokas",
            description: "Verses to recite on waking and while beginning the day.",
            items: [
                item(
                    "Kara Darshana Shloka",
                    "Lakshmi, Saraswati and Govinda",
                    "The verse of looking at one's palms on waking, seeing the divine in one's own hands.",
                    `Karagre Vasate Lakshmih
Karamadhye Sarasvati
Karamule Tu Govindah
Prabhate Kara-Darshanam`,
                    "Lakshmi dwells at the tips of the fingers, Saraswati in the middle of the palm and Govinda at its base. On waking, look at your palms and begin the day remembering that wealth, wisdom and the Divine work through your own hands.",
                    "Traditional morning prayer",
                ),
                item(
                    "Bhumi Vandana Shloka",
                    "Bhumi Devi",
                    "A prayer to Mother Earth, recited before the feet touch the ground in the morning.",
                    `Samudra-Vasane Devi
Parvata-Stana-Mandite
Vishnu-Patni Namastubhyam
Pada-Sparsham Kshamasva Me`,
                    "O Goddess, clothed by the ocean and adorned by mountains, consort of Vishnu, I bow to you. Forgive me for touching you with my feet.",
                    "Traditional morning prayer",
                ),
                item(
                    "Chiranjivi Smarana Shloka",
                    "Chiranjivis",
                    "A verse remembering the seven immortals for a long and healthy life.",
                    `Ashvatthama Balir Vyaso
Hanumamsh Cha Vibhishanah
Kripah Parashuramash Cha
Saptaite Chiranjivinah`,
                    "Ashvatthama, Bali, Vyasa, Hanuman, Vibhishana, Kripa and Parashurama are the seven long-lived ones. Remembering them in the morning is believed to bring health and strength.",
                    "Traditional morning smarana verse",
                ),
                item(
                    "Guru Brahma Shloka",
                    "Guru",
                    "A verse of reverence to the guru as Brahma, Vishnu and Shiva.",
                    `Gurur Brahma Gurur Vishnur
Gurur Devo Maheshvarah
Gurur Sakshat Param Brahma
Tasmai Shri Gurave Namah`,
                    "The guru is Brahma, the guru is Vishnu and the guru is Maheshvara. The guru is the Supreme Brahman made visible. I bow to that guru.",
                    "Guru Gita (Skanda Purana)",
                ),
                item(
                    "Snana Shloka (Invoking the Holy Rivers)",
                    "Ganga and the sacred rivers",
                    "A verse recited while bathing, asking the holy rivers to be present in the water.",
                    `Gange Cha Yamune Chaiva
Godavari Sarasvati
Narmade Sindhu Kaveri
Jale'smin Sannidhim Kuru`,
                    "O Ganga, Yamuna, Godavari, Saraswati, Narmada, Sindhu and Kaveri, please be present in this water. It turns an ordinary bath into an act of purification.",
                    "Traditional bathing prayer",
                ),
            ],
        },
        {
            name: "Daily Slokas",
            description: "Slokas for ordinary moments: beginning work, lighting the lamp, eating and sleeping.",
            items: [
                item(
                    "Shuklambaradharam Vishnum",
                    "Ganesha",
                    "A well-known verse to Vighneshvara recited before beginning any work.",
                    `Shuklambaradharam Vishnum
Shashivarnam Chaturbhujam
Prasanna-Vadanam Dhyayet
Sarva-Vighnopashantaye`,
                    "One should meditate on the all-pervading one, clad in white, moon-coloured, four-armed and with a serene face, so that all obstacles may be removed.",
                    "Traditional Ganesha prayer",
                ),
                item(
                    "Brahmarpanam Brahma Havih",
                    "Brahman",
                    "The verse recited before meals, seeing the meal as an offering to the Divine.",
                    `Brahmarpanam Brahma Havir
Brahmagnau Brahmana Hutam
Brahmaiva Tena Gantavyam
Brahma-Karma-Samadhina`,
                    "The act of offering is Brahman, the offering is Brahman, offered by Brahman into the fire that is Brahman. One who sees Brahman in all action reaches Brahman.",
                    "Bhagavad Gita 4.24",
                ),
                item(
                    "Annapurna Prarthana",
                    "Annapurna",
                    "A prayer to Goddess Annapurna, the giver of food, asking for knowledge and detachment.",
                    `Annapurne Sada Purne
Shankara-Prana-Vallabhe
Jnana-Vairagya-Siddhyartham
Bhiksham Dehi Cha Parvati`,
                    "O Annapurna, ever full, beloved of Shankara, O Parvati, grant me alms of knowledge and detachment.",
                    "Annapurna Ashtakam, final verse (attributed to Adi Shankaracharya)",
                ),
                item(
                    "Deepa Jyoti Shloka",
                    "Deepa Lakshmi",
                    "The verse for lighting the evening lamp.",
                    `Shubham Karoti Kalyanam
Arogyam Dhana-Sampadah
Shatru-Buddhi-Vinashaya
Dipajyotir Namo'stu Te`,
                    "I bow to the light of the lamp, which brings auspiciousness, health and prosperity and destroys hostile thoughts.",
                    "Traditional evening prayer",
                ),
                item(
                    "Ratri Shayana Shloka",
                    "Rama, Skanda, Hanuman, Garuda and Bhima",
                    "A bedtime verse to be remembered before sleep for peaceful rest.",
                    `Rama Skandam Hanumantam
Vainateyam Vrikodaram
Shayane Yah Smaren Nityam
Duhsvapnas Tasya Nashyati`,
                    "One who remembers Rama, Skanda, Hanuman, Garuda and Bhima before sleeping is freed from bad dreams.",
                    "Traditional night prayer",
                ),
            ],
        },
        {
            name: "Wisdom Slokas",
            description: "Verses of dharma, truth and right living from the scriptures.",
            items: [
                item(
                    "Karmanye Vadhikaraste",
                    "Krishna",
                    "Krishna's teaching on acting without attachment to results.",
                    `Karmanye Vadhikaraste
Ma Phaleshu Kadachana
Ma Karma-Phala-Hetur Bhur
Ma Te Sango'stv Akarmani`,
                    "You have a right to action alone, never to its fruits. Do not let the fruit be your motive, and do not become attached to inaction.",
                    "Bhagavad Gita 2.47",
                ),
                item(
                    "Satyameva Jayate",
                    "Satya (Truth)",
                    "The Upanishadic verse declaring that truth alone triumphs.",
                    `Satyameva Jayate Nanritam
Satyena Pantha Vitato Devayanah
Yenakramanty Rishayo Hy Aptakama
Yatra Tat Satyasya Paramam Nidhanam`,
                    "Truth alone triumphs, not falsehood. By truth the path to the gods is spread out, the path on which sages who have fulfilled their desires reach the supreme abode of truth.",
                    "Mundaka Upanishad 3.1.6",
                ),
                item(
                    "Ayam Nijah Paro Veti",
                    "Universal Prayer",
                    "The verse from which the idea of the whole world as one family comes.",
                    `Ayam Nijah Paro Veti
Ganana Laghuchetasam
Udaracharitanam Tu
Vasudhaiva Kutumbakam`,
                    "'This one is mine, that one is a stranger' is the thinking of the narrow-minded. For those of generous character the whole world is one family.",
                    "Maha Upanishad 6.71; Hitopadesha",
                ),
                item(
                    "Dharmo Rakshati Rakshitah",
                    "Dharma",
                    "A verse teaching that dharma protects those who protect it.",
                    `Dharma Eva Hato Hanti
Dharmo Rakshati Rakshitah
Tasmad Dharmo Na Hantavyo
Ma No Dharmo Hato'vadhit`,
                    "Dharma, when destroyed, destroys; dharma, when protected, protects. Therefore dharma should not be abandoned, lest the destroyed dharma destroy us.",
                    "Manusmriti 8.15",
                ),
                item(
                    "Vidya Dadati Vinayam",
                    "Saraswati",
                    "A verse that traces the path from knowledge to humility, worth, wealth, dharma and happiness.",
                    `Vidya Dadati Vinayam
Vinayad Yati Patratam
Patratvad Dhanam Apnoti
Dhanad Dharmam Tatah Sukham`,
                    "Knowledge gives humility; from humility comes worthiness; from worthiness comes wealth; from wealth comes dharma, and from dharma, happiness.",
                    "Hitopadesha (Introduction)",
                ),
            ],
        },
        {
            name: "Children's Slokas",
            description: "Short, simple verses for children to learn and recite.",
            items: [
                item(
                    "Saraswati Namastubhyam (Vidyarambha Shloka)",
                    "Saraswati",
                    "The verse recited by children before beginning their studies.",
                    `Sarasvati Namastubhyam
Varade Kamarupini
Vidyarambham Karishyami
Siddhir Bhavatu Me Sada`,
                    "O Saraswati, giver of boons who takes any form you wish, I bow to you. I am about to begin my studies; may I always be successful.",
                    "Traditional student prayer",
                ),
                item(
                    "Vakratunda Mahakaya",
                    "Ganesha",
                    "A short prayer to Ganesha that children can learn first.",
                    `Vakratunda Mahakaya
Suryakoti-Samaprabha
Nirvighnam Kuru Me Deva
Sarva-Karyeshu Sarvada`,
                    "O Lord with the curved trunk and mighty body, whose radiance equals a million suns, please make all my undertakings free of obstacles, always.",
                    "Traditional Ganesha prayer",
                ),
                item(
                    "Matru Devo Bhava",
                    "Parents, Teacher and Guest",
                    "A verse teaching respect for mother, father, teacher and guest.",
                    `Matru Devo Bhava
Pitru Devo Bhava
Acharya Devo Bhava
Atithi Devo Bhava`,
                    "Treat your mother as God, your father as God, your teacher as God and your guest as God. It teaches children gratitude and respect.",
                    "Taittiriya Upanishad 1.11.2",
                ),
                item(
                    "Annam Brahma Raso Vishnuh",
                    "Brahma, Vishnu and Shiva",
                    "A simple verse of thanks before a meal, easy for children to remember.",
                    `Annam Brahma Raso Vishnur
Bhokta Devo Maheshvarah
Evam Jnatva Tu Yo Bhunkte
Annadosho Na Lipyate`,
                    "Food is Brahma, its essence is Vishnu and the one who eats is Maheshvara. One who eats knowing this is not stained by any fault of the food.",
                    "Traditional mealtime prayer",
                ),
                item(
                    "Kakacheshta Bakadhyanam",
                    "Saraswati",
                    "A Subhashita on the five qualities of a good student.",
                    `Kakacheshta Bakadhyanam
Shvananidra Tathaiva Cha
Alpahari Griha-Tyagi
Vidyarthi Pancha-Lakshanam`,
                    "A student should have the effort of a crow, the focus of a heron, the light sleep of a dog, a modest appetite and freedom from too much attachment to home. These are the five marks of a student.",
                    "Traditional Subhashita",
                ),
            ],
        },
        {
            name: "Prayer Slokas",
            description: "Slokas of surrender, devotion and forgiveness.",
            items: [
                item(
                    "Kayena Vacha Manasendriyair Va",
                    "Narayana",
                    "A verse offering every action of body, speech and mind to Narayana.",
                    `Kayena Vacha Manasendriyair Va
Buddhyatmana Va Prakriteh Svabhavat
Karomi Yad Yat Sakalam Parasmai
Narayanayeti Samarpayami`,
                    "Whatever I do by body, speech, mind, senses, intellect or my nature, I offer it all to the Supreme Narayana.",
                    "Bhagavata Purana 11.2.36",
                ),
                item(
                    "Sarva Mangala Mangalye",
                    "Durga",
                    "A famous salutation to the Goddess as the auspiciousness in all that is auspicious.",
                    `Sarva-Mangala-Mangalye
Shive Sarvartha-Sadhike
Sharanye Tryambake Gauri
Narayani Namo'stu Te`,
                    "O auspiciousness of all that is auspicious, O Shiva, accomplisher of all aims, giver of refuge, three-eyed Gauri, Narayani, I bow to you.",
                    "Devi Mahatmya (Durga Saptashati), Chapter 11",
                ),
                item(
                    "Karacharana Kritam Va",
                    "Shiva",
                    "A prayer asking Shiva to forgive every fault committed through body, speech or mind.",
                    `Kara-Charana-Kritam Va
Kayajam Karmajam Va
Shravana-Nayanajam Va
Manasam Vaparadham
Vihitam Avihitam Va
Sarvam Etat Kshamasva
Jaya Jaya Karunabdhe
Shri Mahadeva Shambho`,
                    "Forgive all my faults, whether done by hands or feet, by body or action, by ears or eyes, or by the mind, whether prescribed or forbidden. Glory to you, ocean of compassion, Mahadeva Shambho.",
                    "Traditional prayer, attributed to Adi Shankaracharya",
                ),
                item(
                    "Anayasena Maranam",
                    "Parameshvara",
                    "A prayer for a life without begging and a death without suffering, in the presence of the Lord.",
                    `Anayasena Maranam
Vina Dainyena Jivanam
Dehante Tava Sannidhyam
Dehi Me Parameshvara`,
                    "O Supreme Lord, grant me death without pain, a life without dependence, and your presence at the end of the body.",
                    "Traditional devotional prayer",
                ),
                item(
                    "Aparadha Sahasrani",
                    "Devi",
                    "A verse asking the Divine Mother to forgive daily mistakes.",
                    `Aparadha-Sahasrani
Kriyante'harnisham Maya
Daso'yam Iti Mam Matva
Kshamasva Parameshvari`,
                    "I commit thousands of faults day and night. Considering me your servant, please forgive me, O Supreme Goddess.",
                    "Devi Aparadha Kshamapana Stotra (attributed to Adi Shankaracharya)",
                ),
            ],
        },
    ],
};
