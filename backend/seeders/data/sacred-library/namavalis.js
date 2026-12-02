const item = (title, deity, short_description, content, meaning, source) => ({
    title, deity, short_description, content, meaning, source,
});

// Each name is written as "Om <name> Namah", one per line.
const om = (names) => names.map((n) => `Om ${n} Namah`).join("\n");

module.exports = {
    name: "Namavalis",
    description: "Namavalis: the sacred names of the deities, recited one by one.",
    subcategories: [
        {
            name: "Ashtottara Shatanamavali (108 Names)",
            description: "The 108 names of a deity. Each entry here gives the opening names as an excerpt.",
            items: [
                item(
                    "Ganesha Ashtottara Shatanamavali (Excerpt)",
                    "Ganesha",
                    "Excerpt: the first 10 of the 108 names of Lord Ganesha.",
                    om([
                        "Vinayakaya", "Vighnarajaya", "Gaurisutaya", "Ganeshvaraya", "Skandagrajaya",
                        "Avyayaya", "Putaya", "Dakshaya", "Adhyakshaya", "Dvijapriyaya",
                    ]),
                    "These names praise Ganesha as the remover of obstacles, lord of the Ganas, son of Gauri and elder brother of Skanda. Reciting them at the start of a task asks for a clear path.",
                    "Traditional Ashtottara Shatanamavali",
                ),
                item(
                    "Shiva Ashtottara Shatanamavali (Excerpt)",
                    "Shiva",
                    "Excerpt: the first 20 of the 108 names of Lord Shiva.",
                    om([
                        "Shivaya", "Maheshvaraya", "Shambhave", "Pinakine", "Shashishekharaya",
                        "Vamadevaya", "Virupakshaya", "Kapardine", "Nilalohitaya", "Shankaraya",
                        "Shulapanaye", "Khatvangine", "Vishnuvallabhaya", "Shipivishtaya", "Ambikanathaya",
                        "Shrikanthaya", "Bhaktavatsalaya", "Bhavaya", "Sharvaya", "Trilokeshaya",
                    ]),
                    "The names describe Shiva as the auspicious one, the great lord, the bearer of the Pinaka bow and the crescent moon, the blue-throated, and the one who is affectionate to his devotees.",
                    "Traditional Ashtottara Shatanamavali",
                ),
                item(
                    "Vishnu Ashtottara Shatanamavali (Excerpt)",
                    "Vishnu",
                    "Excerpt: the first 12 of the 108 names of Lord Vishnu.",
                    om([
                        "Vishnave", "Lakshminathaya", "Krishnaya", "Vaikunthaya", "Garudadhvajaya",
                        "Parabrahmane", "Jagannathaya", "Vasudevaya", "Trivikramaya", "Daityantakaya",
                        "Madhuripave", "Tarkshyavahanaya",
                    ]),
                    "These names address Vishnu as the all-pervading one, consort of Lakshmi, lord of Vaikuntha with the Garuda banner, the Supreme Brahman, and lord of the universe.",
                    "Traditional Ashtottara Shatanamavali",
                ),
                item(
                    "Lakshmi Ashtottara Shatanamavali (Excerpt)",
                    "Lakshmi",
                    "Excerpt: the first 16 of the 108 names of Goddess Lakshmi.",
                    om([
                        "Prakrityai", "Vikrityai", "Vidyayai", "Sarvabhuta-Hitapradayai", "Shraddhayai",
                        "Vibhutyai", "Surabhyai", "Paramatmikayai", "Vache", "Padmalayayai",
                        "Padmayai", "Shuchaye", "Svahayai", "Svadhayai", "Sudhayai", "Dhanyayai",
                    ]),
                    "The names praise Lakshmi as nature itself, as knowledge and faith, as the lotus-dwelling goddess and the giver of well-being to all beings.",
                    "Traditional Ashtottara Shatanamavali",
                ),
                item(
                    "Durga Ashtottara Shatanamavali (Excerpt)",
                    "Durga",
                    "Excerpt: the first 12 of the 108 names of Goddess Durga.",
                    om([
                        "Durgayai", "Shivayai", "Mahalakshmyai", "Mahagauryai", "Chandikayai",
                        "Sarvajnayai", "Sarvalokeshyai", "Sarvakarmaphalapradayai", "Sarvatirthamayyai",
                        "Punyayai", "Devayonaye", "Ayonijayai",
                    ]),
                    "These names address the Goddess as Durga, the auspicious one, the great Lakshmi and Gauri, the all-knowing mistress of all worlds who gives the fruit of every action.",
                    "Traditional Ashtottara Shatanamavali",
                ),
            ],
        },
        {
            name: "Sahasranamavali (1000 Names)",
            description: "The thousand names of the deities. Entries here give the opening names or invocation verses as excerpts.",
            items: [
                item(
                    "Vishnu Sahasranama (Excerpt: Opening Verses)",
                    "Vishnu",
                    "Excerpt: the first five verses of the thousand names of Vishnu.",
                    `Om Vishvam Vishnur Vashatkaro Bhutabhavyabhavatprabhuh
Bhutakrid Bhutabhrid Bhavo Bhutatma Bhutabhavanah
Putatma Paramatma Cha Muktanam Paramam Gatih
Avyayah Purushah Sakshi Kshetrajno'kshara Eva Cha
Yogo Yogavidam Neta Pradhanapurusheshvarah
Narasimhavapuh Shriman Keshavah Purushottamah
Sarvah Sharvah Shivah Sthanur Bhutadir Nidhir Avyayah
Sambhavo Bhavano Bharta Prabhavah Prabhur Ishvarah
Svayambhuh Shambhur Adityah Pushkaraksho Mahasvanah
Anadinidhano Dhata Vidhata Dhatur Uttamah`,
                    "The thousand names open by calling Vishnu the universe itself, the one who pervades all, lord of past, present and future, the supreme goal of the liberated, the imperishable witness and the lord of all beings.",
                    "Mahabharata, Anushasana Parva (Vishnu Sahasranama)",
                ),
                item(
                    "Vishnu Sahasranama Purvapithika (Invocation to Vyasa)",
                    "Vishnu",
                    "Excerpt: the invocation verses traditionally recited before the Vishnu Sahasranama.",
                    `Vyasam Vasishtha-Naptaram Shakteh Pautram Akalmasham
Parasharatmajam Vande Shukatatam Tapo-Nidhim
Vyasaya Vishnu-Rupaya Vyasa-Rupaya Vishnave
Namo Vai Brahma-Nidhaye Vasishthaya Namo Namah
Avikaraya Shuddhaya Nityaya Paramatmane
Sada Ekarupa-Rupaya Vishnave Sarva-Jishnave`,
                    "These verses bow to Sage Vyasa, great-grandson of Vasishtha and son of Parashara, who is described as Vishnu himself, and then to Vishnu, who is unchanging, pure and eternal.",
                    "Traditional invocation preceding the Vishnu Sahasranama",
                ),
                item(
                    "Lalita Sahasranama (Excerpt: Opening Names)",
                    "Lalita Tripurasundari",
                    "Excerpt: the first ten of the thousand names of Goddess Lalita.",
                    om([
                        "Shri Matre", "Shri Maharajnyai", "Shrimat-Simhasaneshvaryai",
                        "Chidagni-Kunda-Sambhutayai", "Devakarya-Samudyatayai", "Udyadbhanu-Sahasrabhayai",
                        "Chaturbahu-Samanvitayai", "Ragasvarupa-Pashadhyayai", "Krodhakarankushojjvalayai",
                        "Manorupekshu-Kodandayai",
                    ]),
                    "The names open by greeting the Goddess as the auspicious Mother and great Queen who sits on the lion throne, born from the fire of pure consciousness for the cause of the gods.",
                    "Brahmanda Purana (Lalitopakhyana, Lalita Sahasranama)",
                ),
                item(
                    "Lalita Sahasranama Dhyana Shloka",
                    "Lalita Tripurasundari",
                    "The meditation verse on the form of the Goddess, recited before the thousand names.",
                    `Sindurarunavigrahaam Trinayanaam Manikya-Mauli-Sphurat
Tara-Nayaka-Shekharaam Smitamukhim Apina-Vakshoruhaam
Panibhyam Alipurna-Ratna-Chashakam Raktotpalam Bibhratim
Saumyam Ratna-Ghatastha-Rakta-Charanaam Dhyayet Parambikam`,
                    "One should meditate on the Supreme Mother, whose body is red like vermilion, who has three eyes and a crown of jewels with the moon, a smiling face and full breasts, holding a gem cup and a red lotus in her hands.",
                    "Lalita Sahasranama dhyana verse (Brahmanda Purana tradition)",
                ),
                item(
                    "Shiva Sahasranama (Excerpt: Opening Names)",
                    "Shiva",
                    "Excerpt: the opening names from the Shiva Sahasranama of the Mahabharata.",
                    `Sthirah Sthanuh Prabhur Bhimah Pravaro Varado Varah
Sarvatma Sarvavikhyatah Sarvah Sarvakaro Bhavah
Jati Charmi Shikhandi Cha Sarvangah Sarvabhavanah`,
                    "These names speak of Shiva as the steady, motionless lord, powerful and formidable, the best of givers of boons, the soul of all, famed everywhere, the matted-haired one and the source of all beings.",
                    "Mahabharata, Anushasana Parva (Shiva Sahasranama)",
                ),
            ],
        },
        {
            name: "Short Namavalis",
            description: "Short lists of names, from 8 to 12, that are easy to recite daily.",
            items: [
                item(
                    "Hanuman Dvadasha Nama",
                    "Hanuman",
                    "The twelve names of Hanuman, recited for strength and fearlessness.",
                    `Hanuman Anjaniputro Vayuputro Mahabalah
Ramesht Phalgunasakha Pingaksho Amitavikramah
Udadhikramanashchaiva Sitashoka-Vinashanah
Lakshmanapranadata Cha Dashagrivasya Darpaha`,
                    "The names call Hanuman the son of Anjani and the Wind, of great strength, dear to Rama, friend of Arjuna, tawny-eyed and of boundless valour, crosser of the ocean, remover of Sita's sorrow, giver of life to Lakshmana and humbler of Ravana's pride.",
                    "Traditional Hanuman prayer",
                ),
                item(
                    "Saraswati Dvadasha Nama",
                    "Saraswati",
                    "The twelve names of Goddess Saraswati, recited by students for learning.",
                    `Prathamam Bharati Nama Dvitiyam Cha Sarasvati
Tritiyam Sharada Devi Chaturtham Hamsavahini
Panchamam Jagatikhyata Shashtham Vagishvari Tatha
Saptamam Kumudi Prokta Ashtamam Brahmacharini
Navamam Buddhidatri Cha Dashamam Varadayini
Ekadasham Kshudraghanta Dvadasham Bhuvaneshvari`,
                    "These twelve names, among them Bharati, Sharada, Vagishvari and Buddhidatri (giver of intellect), praise Saraswati as the goddess of speech, knowledge and the arts.",
                    "Traditional Saraswati prayer",
                ),
                item(
                    "Dashavatara Namavali",
                    "Vishnu",
                    "The ten incarnations of Vishnu recited as a short namavali.",
                    om([
                        "Matsyaya", "Kurmaya", "Varahaya", "Narasimhaya", "Vamanaya",
                        "Parashuramaya", "Ramaya", "Balaramaya", "Krishnaya", "Kalkine",
                    ]),
                    "The names honour the ten forms in which Vishnu is said to descend to protect dharma: the fish, tortoise, boar, man-lion, dwarf, Parashurama, Rama, Balarama, Krishna and Kalki. Some traditions name Buddha in place of Balarama.",
                    "Traditional Dashavatara listing",
                ),
                item(
                    "Ashta Lakshmi Namavali",
                    "Lakshmi",
                    "The eight forms of Goddess Lakshmi, who bestow the eight kinds of prosperity.",
                    om([
                        "Adilakshmyai", "Dhanyalakshmyai", "Dhairyalakshmyai", "Gajalakshmyai",
                        "Santanalakshmyai", "Vijayalakshmyai", "Vidyalakshmyai", "Dhanalakshmyai",
                    ]),
                    "Lakshmi is worshipped as primal, grain, courage, royal, progeny, victory, knowledge and wealth. The eight names pray for well-being in every area of life.",
                    "Traditional (Ashta Lakshmi Stotram tradition)",
                ),
                item(
                    "Navagraha Namavali",
                    "Navagraha",
                    "The names of the nine planetary deities recited for peace and balance.",
                    om([
                        "Suryaya", "Chandraya", "Mangalaya", "Budhaya", "Brihaspataye",
                        "Shukraya", "Shanaishcharaya", "Rahave", "Ketave",
                    ]),
                    "The names of the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu. They are recited to seek harmony with the cosmic influences that shape life.",
                    "Traditional Navagraha worship",
                ),
            ],
        },
    ],
};
