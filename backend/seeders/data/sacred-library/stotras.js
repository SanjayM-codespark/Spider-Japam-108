const item = (title, deity, short_description, content, meaning, source) => ({
    title, deity, short_description, content, meaning, source,
});

module.exports = {
    name: "Stotras",
    description: "Devotional stotras and hymns.",
    subcategories: [
        {
            name: "Protection Stotras",
            description: "Hymns recited for protection, courage and relief from distress.",
            items: [
                item(
                    "Hanuman Chalisa",
                    "Hanuman",
                    "The complete forty verses of the Hanuman Chalisa with its opening and closing dohas.",
                    `Shri Guru Charan Saroj Raj, Nij Man Mukur Sudhari
Baranau Raghubar Bimal Jasu, Jo Dayaku Phal Chari
Buddhiheen Tanu Janike, Sumiro Pavan Kumar
Bal Buddhi Vidya Dehu Mohi, Harahu Kalesh Vikar

Jai Hanuman Gyan Gun Sagar
Jai Kapis Tihun Lok Ujagar
Ram Doot Atulit Bal Dhama
Anjani Putra Pavansut Nama
Mahabir Bikram Bajrangi
Kumati Nivar Sumati Ke Sangi
Kanchan Baran Biraj Subesa
Kanan Kundal Kunchit Kesa
Hath Bajra Aur Dhvaja Biraje
Kandhe Moonj Janehu Sajai
Shankar Suvan Kesari Nandan
Tej Pratap Maha Jag Bandan
Vidyavan Guni Ati Chatur
Ram Kaj Karibe Ko Atur
Prabhu Charitra Sunibe Ko Rasiya
Ram Lakhan Sita Man Basiya
Sukshma Roop Dhari Siyahin Dikhava
Bikat Roop Dhari Lank Jarava
Bhim Roop Dhari Asur Sanhare
Ramchandra Ke Kaj Sanvare
Laye Sanjivan Lakhan Jiyaye
Shri Raghubir Harashi Ur Laye
Raghupati Kinhi Bahut Badai
Tum Mam Priya Bharat Hi Sam Bhai
Sahas Badan Tumharo Jas Gavai
Asa Kahi Shripati Kanth Lagavai
Sanakadik Brahmadi Muneesa
Narad Sarad Sahit Aheesa
Jam Kuber Digpal Jahan Te
Kabi Kobid Kahi Sake Kahan Te
Tum Upkar Sugrivahin Kinha
Ram Milaye Rajpad Dinha
Tumharo Mantra Bibhishan Mana
Lankeshwar Bhaye Sab Jag Jana
Yug Sahastra Jojan Par Bhanu
Leelyo Tahi Madhur Phal Janu
Prabhu Mudrika Meli Mukh Mahin
Jaladhi Langhi Gaye Achraj Nahin
Durgam Kaj Jagat Ke Jete
Sugam Anugraha Tumhre Tete
Ram Duare Tum Rakhvare
Hot Na Agya Binu Paisare
Sab Sukh Lahai Tumhari Sarna
Tum Rakshak Kahu Ko Darna
Aapan Tej Samharo Aapai
Teenon Lok Hank Te Kanpai
Bhoot Pisach Nikat Nahin Aavai
Mahabir Jab Naam Sunavai
Nase Rog Harai Sab Peera
Japat Nirantar Hanumat Beera
Sankat Te Hanuman Chhudavai
Man Kram Vachan Dhyan Jo Lavai
Sab Par Ram Tapasvi Raja
Tin Ke Kaj Sakal Tum Saja
Aur Manorath Jo Koi Lavai
Soi Amit Jeevan Phal Pavai
Charon Yug Partap Tumhara
Hai Parsiddha Jagat Ujiyara
Sadhu Sant Ke Tum Rakhware
Asur Nikandan Ram Dulare
Ashta Siddhi Nav Nidhi Ke Data
Asa Bar Deen Janki Mata
Ram Rasayan Tumhare Pasa
Sada Raho Raghupati Ke Dasa
Tumhare Bhajan Ram Ko Pavai
Janam Janam Ke Dukh Bisravai
Anta Kal Raghubar Pur Jai
Jahan Janma Hari-Bhakta Kahai
Aur Devta Chitta Na Dharai
Hanumat Sei Sarva Sukh Karai
Sankat Kate Mite Sab Peera
Jo Sumirai Hanumat Balbeera
Jai Jai Jai Hanuman Gosain
Kripa Karahu Gurudev Ki Nain
Jo Sat Bar Path Kare Koi
Chhutahi Bandi Maha Sukh Hoi
Jo Yah Padhe Hanuman Chalisa
Hoy Siddhi Sakhi Gaureesa
Tulsidas Sada Hari Chera
Keejai Nath Hridaya Mahan Dera

Pavan Tanay Sankat Harana, Mangal Murati Roop
Ram Lakhan Sita Sahit, Hridaya Basahu Sur Bhoop`,
                    "Tulsidas praises Hanuman as the ocean of wisdom and virtue, the messenger of Rama and the remover of fear and suffering. The hymn recounts his deeds: leaping the ocean, burning Lanka, bringing the Sanjivani herb. It closes with a prayer that he dwell in the devotee's heart with Rama, Lakshmana and Sita.",
                    "Hanuman Chalisa by Goswami Tulsidas",
                ),
                item(
                    "Sankata Nashana Ganesha Stotra",
                    "Ganesha",
                    "A stotra listing twelve names of Ganesha, recited to remove troubles and obstacles.",
                    `Pranamya Shirasa Devam Gauri-Putram Vinayakam
Bhakta-Vasam Smaren Nityam Ayuh-Kamartha-Siddhaye
Prathamam Vakratundam Cha Ekadantam Dvitiyakam
Tritiyam Krishna-Pingaksham Gajavaktram Chaturthakam
Lambodaram Panchamam Cha Shashtham Vikatameva Cha
Saptamam Vighnarajendram Dhumravarnam Tathashtamam
Navamam Bhalachandram Cha Dashamam Tu Vinayakam
Ekadasham Ganapatim Dvadasham Tu Gajananam
Dvadashaitani Namani Trisandhyam Yah Pathen Narah
Na Cha Vighna-Bhayam Tasya Sarva-Siddhi-Karam Prabho`,
                    "Bowing to Gauri's son Vinayaka, one should remember him daily for long life, desires and prosperity. The twelve names are Vakratunda, Ekadanta, Krishnapingaksha, Gajavaktra, Lambodara, Vikata, Vighnarajendra, Dhumravarna, Bhalachandra, Vinayaka, Ganapati and Gajanana. One who recites them three times a day has no fear of obstacles.",
                    "Narada Purana (Sankata Nashana Ganesha Stotra)",
                ),
                item(
                    "Rama Raksha Stotra (Selected Verses)",
                    "Rama",
                    "Excerpt: selected verses of the protective hymn of Rama.",
                    `Charitam Raghunathasya Shatakoti-Pravistaram
Ekaikam Aksharam Pumsam Maha-Pataka-Nashanam
Dhyatva Nilotpala-Shyamam Ramam Rajiva-Lochanam
Janaki-Lakshmanopetam Jata-Mukuta-Mandalam
Rama-Raksham Pathet Prajnah Papaghnim Sarva-Kamadam
Shiro Me Raghavah Patu Bhalam Dasharathatmajah
Kausalyeyo Drishau Patu Vishvamitra-Priyah Shrutih
Ghranam Patu Makhatrata Mukham Saumitri-Vatsalah
Jihvam Vidyanidhih Patu Kantham Bharata-Vanditah
Skandhau Divyayudhah Patu Bhujau Bhagneshakarmukah`,
                    "The story of Rama, vast as a hundred crore verses, destroys even great sins in every syllable. Meditating on Rama, dark as a blue lotus and lotus-eyed, with Sita and Lakshmana, the devotee asks Rama to guard each part of the body in turn, from the head to the shoulders.",
                    "Rama Raksha Stotra, attributed to Sage Budha Kaushika",
                ),
                item(
                    "Gajendra Moksha Stuti (Excerpt)",
                    "Vishnu",
                    "Excerpt: the opening prayer of the elephant Gajendra, who called on Vishnu for rescue.",
                    `Om Namo Bhagavate Tasmai Yata Etat Chid-Atmakam
Purushayadi-Bijaya Parayeshaya Dhimahi
Yasminn Idam Yatash Chedam Yenedam Ya Idam Svayam
Yo'smat Parasmach Cha Parastam Prapadye Svayambhuvam`,
                    "I bow to the Lord from whom this conscious universe arises, who is the primal seed of all and the supreme master. I take refuge in the self-born one, in whom, from whom, by whom and as whom all this exists, and who is beyond cause and effect.",
                    "Bhagavata Purana, Canto 8, Chapter 3",
                ),
                item(
                    "Durga Suktam (Opening Mantra)",
                    "Durga (Agni Jatavedas)",
                    "Excerpt: the opening Vedic mantra of the Durga Suktam, a prayer to be carried across difficulties.",
                    `Om Jatavedase Sunavama Somam
Aratiyato Nidahati Vedah
Sa Nah Parshad Ati Durgani Vishva
Naveva Sindhum Duritaty Agnih`,
                    "For Jatavedas (Agni) we press the Soma. May he burn the wealth of those who hate us. May he carry us across all difficulties, as a boat carries one across the river, and across all sins.",
                    "Rigveda 1.99.1",
                ),
            ],
        },
        {
            name: "Praise Stotras",
            description: "Hymns that praise the glory and qualities of the deities.",
            items: [
                item(
                    "Madhurashtakam",
                    "Krishna",
                    "The eight verses that praise every aspect of Krishna as sweetness itself.",
                    `Adharam Madhuram Vadanam Madhuram
Nayanam Madhuram Hasitam Madhuram
Hridayam Madhuram Gamanam Madhuram
Madhuradhipater Akhilam Madhuram

Vachanam Madhuram Charitam Madhuram
Vasanam Madhuram Valitam Madhuram
Chalitam Madhuram Bhramitam Madhuram
Madhuradhipater Akhilam Madhuram

Venur Madhuro Renur Madhurah
Panir Madhurah Padau Madhurau
Nrityam Madhuram Sakhyam Madhuram
Madhuradhipater Akhilam Madhuram

Gitam Madhuram Pitam Madhuram
Bhuktam Madhuram Suptam Madhuram
Rupam Madhuram Tilakam Madhuram
Madhuradhipater Akhilam Madhuram

Karanam Madhuram Taranam Madhuram
Haranam Madhuram Smaranam Madhuram
Vamitam Madhuram Shamitam Madhuram
Madhuradhipater Akhilam Madhuram

Gunja Madhura Mala Madhura
Yamuna Madhura Vichi Madhura
Salilam Madhuram Kamalam Madhuram
Madhuradhipater Akhilam Madhuram

Gopi Madhura Lila Madhura
Yuktam Madhuram Muktam Madhuram
Drishtam Madhuram Shishtam Madhuram
Madhuradhipater Akhilam Madhuram

Gopa Madhura Gavo Madhura
Yashtir Madhura Srishtir Madhura
Dalitam Madhuram Phalitam Madhuram
Madhuradhipater Akhilam Madhuram`,
                    "Each verse praises Krishna's lips, face, eyes, speech, walk, flute, dance, the Yamuna, the gopis and the cowherds, and ends with the same line: everything about the Lord of sweetness is sweet. It turns the devotee's mind to the beauty of the Lord.",
                    "Madhurashtakam, attributed to Sri Vallabhacharya",
                ),
                item(
                    "Ganesha Pancharatnam (Selected Verses)",
                    "Ganesha",
                    "Excerpt: the first two of the five verses praising Ganesha.",
                    `Mudakaratta-Modakam Sada Vimukti-Sadhakam
Kalaadharavatamsakam Vilasi-Loka-Rakshakam
Anayakaika-Nayakam Vinashitebha-Daityakam
Natashubhashu-Nashakam Namami Tam Vinayakam

Natetaratibhishanam Navoditarka-Bhasvaram
Namatsurari-Nirjaram Natadhikapad-Uddharam
Sureshvaram Nidhishvaram Gajeshvaram Ganeshvaram
Maheshvaram Tam Ashraye Paratparam Nirantaram`,
                    "I bow to Vinayaka, who holds a sweet modaka in joy and is always a means to liberation, wearing the crescent moon and protecting the worlds. He is the leader of the leaderless, the slayer of the elephant demon and the destroyer of the devotee's troubles. He is fearsome to those who do not bow, shining like the rising sun, and a refuge to the gods and to the fallen.",
                    "Ganesha Pancharatnam, attributed to Adi Shankaracharya",
                ),
                item(
                    "Atulita Baladhamam (Hanuman Stuti)",
                    "Hanuman",
                    "The Sanskrit verse praising Hanuman from the Sundara Kanda of the Ramacharitamanas.",
                    `Atulita-Baladhamam Hema-Shailabha-Deham
Danuja-Vana-Krishanum Jnaninam Agraganyam
Sakala-Guna-Nidhanam Vanaranam Adhisham
Raghupati-Priya-Bhaktam Vatajatam Namami`,
                    "I bow to the son of the Wind, abode of matchless strength, whose body shines like a golden mountain, a fire to the forest of demons, foremost among the wise, treasury of all virtues, lord of the vanaras and dear devotee of Rama.",
                    "Ramacharitamanas of Tulsidas, Sundara Kanda (invocation)",
                ),
                item(
                    "Aditya Hridayam (Selected Verses)",
                    "Surya",
                    "Excerpt: the opening verses in which Sage Agastya teaches Rama the hymn to the Sun.",
                    `Tato Yuddha-Parishrantam Samare Chintaya Sthitam
Ravanam Chagrato Drishtva Yuddhaya Samupasthitam
Daivataishcha Samagamya Drashtum Abhyagato Ranam
Upagamyabravid Ramam Agastyo Bhagavan Rishih
Rama Rama Mahabaho Shrinu Guhyam Sanatanam
Yena Sarvan Arin Vatsa Samare Vijayishyase
Adityahridayam Punyam Sarva-Shatru-Vinashanam
Jayavaham Japen Nityam Akshayyam Paramam Shivam`,
                    "As Rama stood weary and worried in battle with Ravana before him, the sage Agastya came and taught him the eternal secret, the Aditya Hridayam: a holy hymn to the Sun that destroys enemies, brings victory and is auspicious and inexhaustible when chanted daily.",
                    "Valmiki Ramayana, Yuddha Kanda 107",
                ),
                item(
                    "Dashavatara Stotram (Excerpt: First Five Avatars)",
                    "Vishnu",
                    "Excerpt: the first five verses of Jayadeva's hymn praising Vishnu's ten incarnations.",
                    `Pralaya-Payodhi-Jale Dhritavan Asi Vedam
Vihita-Vahitra-Charitram Akhedam
Keshava Dhrita-Mina-Sharira Jaya Jagadisha Hare

Kshitir Iha Vipulatare Tishthati Tava Prishthe
Dharana-Kina-Chakra-Garishthe
Keshava Dhrita-Kachchhapa-Rupa Jaya Jagadisha Hare

Vasati Dashana-Shikhare Dharani Tava Lagna
Shashini Kalanka-Kaleva Nimagna
Keshava Dhrita-Sukara-Rupa Jaya Jagadisha Hare

Tava Kara-Kamala-Vare Nakham Adbhuta-Shringam
Dalita-Hiranyakashipu-Tanu-Bhringam
Keshava Dhrita-Narahari-Rupa Jaya Jagadisha Hare

Chhalayasi Vikramane Balim Adbhuta-Vamana
Pada-Nakha-Nira-Janita-Jana-Pavana
Keshava Dhrita-Vamana-Rupa Jaya Jagadisha Hare`,
                    "O Keshava, lord of the universe, you took the form of the fish and saved the Vedas from the flood, the tortoise that bore the earth, the boar who lifted her on his tusk, Narasimha who tore the demon Hiranyakashipu, and Vamana who tricked King Bali, and whose feet purify the world. Glory to you.",
                    "Gita Govinda of Jayadeva (Dashavatara Stotra)",
                ),
            ],
        },
        {
            name: "Daily Stotras",
            description: "Stotras suitable for daily recitation.",
            items: [
                item(
                    "Navagraha Stotra",
                    "Navagraha",
                    "The nine verses in praise of the Sun, Moon and the other planetary deities.",
                    `Japa-Kusuma-Sankasham Kashyapeyam Mahadyutim
Tamorim Sarva-Papaghnam Pranato'smi Divakaram

Dadhi-Shankha-Tusharabham Kshirodarnava-Sambhavam
Namami Shashinam Somam Shambhor Mukuta-Bhushanam

Dharani-Garbha-Sambhutam Vidyut-Kanti-Samaprabham
Kumaram Shakti-Hastam Tam Mangalam Pranamamyaham

Priyangu-Kalika-Shyamam Rupenapratimam Budham
Saumyam Saumya-Gunopetam Tam Budham Pranamamyaham

Devanam Cha Rishinam Cha Gurum Kanchana-Sannibham
Buddhi-Bhutam Trilokesham Tam Namami Brihaspatim

Himakunda-Mrinalabham Daityanam Paramam Gurum
Sarva-Shastra-Pravaktaram Bhargavam Pranamamyaham

Nilanjana-Samabhasam Ravi-Putram Yamagrajam
Chhaya-Martanda-Sambhutam Tam Namami Shanaishcharam

Ardhakayam Mahaviryam Chandraditya-Vimardanam
Simhika-Garbha-Sambhutam Tam Rahum Pranamamyaham

Palasha-Pushpa-Sankasham Taraka-Graha-Mastakam
Raudram Raudratmakam Ghoram Tam Ketum Pranamamyaham`,
                    "Each verse bows to one of the nine planetary deities: the Sun, bright as the hibiscus; the Moon, white as curd and conch; Mars, born of the earth; Mercury; Jupiter, teacher of the gods; Venus, teacher of the demons; Saturn, son of the Sun; Rahu and Ketu. It is recited to seek harmony with their influence.",
                    "Navagraha Stotra, traditionally attributed to Sage Vyasa",
                ),
                item(
                    "Bhaja Govindam (Opening Verse)",
                    "Govinda",
                    "Excerpt: the first verse of Adi Shankaracharya's call to worship Govinda.",
                    `Bhaja Govindam Bhaja Govindam
Govindam Bhaja Mudhamate
Samprapte Sannihite Kale
Nahi Nahi Rakshati Dukrin Karane`,
                    "Worship Govinda, worship Govinda, O fool! When the appointed time arrives, the rules of grammar will not save you. It urges us to turn to the Divine instead of spending life only on learning and worldly pursuits.",
                    "Bhaja Govindam (Moha Mudgara), attributed to Adi Shankaracharya",
                ),
                item(
                    "Tulasi Ashtanama Stotra",
                    "Tulasi",
                    "The eight names of Tulasi recited while worshipping the holy basil plant.",
                    `Vrinda Vrindavani Vishvapujita Vishvapavani
Pushpasara Nandini Cha Tulasi Krishna-Jivani
Etan Namashtakam Chaiva Stotram Namartha-Sanyutam
Yah Pathet Tam Cha Sampujya Sa Labhet Ashvamedha-Phalam`,
                    "The eight names of Tulasi are Vrinda, Vrindavani, Vishvapujita, Vishvapavani, Pushpasara, Nandini, Tulasi and Krishna-Jivani. It is said that one who worships her and recites these names gains the merit of a great sacrifice.",
                    "Traditional Tulasi stotra",
                ),
                item(
                    "Shri Suktam (Opening Mantras)",
                    "Lakshmi",
                    "Excerpt: the first two mantras of the Vedic hymn to Lakshmi.",
                    `Hiranya-Varnam Harinim Suvarna-Rajata-Srajam
Chandram Hiranmayim Lakshmim Jatavedo Ma Avaha
Tam Ma Avaha Jatavedo Lakshmim Anapagaminim
Yasyam Hiranyam Vindeyam Gam Ashvam Purushan Aham`,
                    "O Jatavedas, bring to me Lakshmi, golden-hued, shining like the moon and adorned with garlands of gold and silver. Bring to me that unfailing Lakshmi by whom I may gain gold, cattle, horses and good companions.",
                    "Shri Suktam, Rigveda Khila",
                ),
                item(
                    "Gajananam Bhutaganadi Sevitam",
                    "Ganesha",
                    "A short stotra to Ganesha as the remover of sorrow, recited at the start of the day.",
                    `Gajananam Bhutaganadi-Sevitam
Kapittha-Jambu-Phala-Sara-Bhakshitam
Umasutam Shoka-Vinasha-Karanam
Namami Vighneshvara-Pada-Pankajam`,
                    "I bow to the lotus feet of Vighneshvara, the elephant-faced son of Uma, served by Bhutas and Ganas, who enjoys the wood-apple and rose-apple and is the cause of sorrow's end.",
                    "Traditional Ganesha stotra",
                ),
            ],
        },
        {
            name: "Goddess Stotras",
            description: "Hymns to Lakshmi, Saraswati, Durga and the Divine Mother.",
            items: [
                item(
                    "Mahalakshmi Ashtakam",
                    "Mahalakshmi",
                    "The eight verses of praise to Mahalakshmi, traditionally attributed to Indra.",
                    `Namastestu Mahamaye Shripithe Surapujite
Shankha-Chakra-Gada-Haste Mahalakshmi Namostute

Namaste Garudarudhe Kolasura-Bhayankari
Sarvapapa-Hare Devi Mahalakshmi Namostute

Sarvajne Sarvavarade Sarvadushta-Bhayankari
Sarvaduhkha-Hare Devi Mahalakshmi Namostute

Siddhi-Buddhi-Prade Devi Bhukti-Mukti-Pradayini
Mantra-Murte Sada Devi Mahalakshmi Namostute

Adyanta-Rahite Devi Adyashakti-Maheshvari
Yogaje Yoga-Sambhute Mahalakshmi Namostute

Sthula-Sukshma-Maharaudre Mahashakti-Mahodare
Mahapapa-Hare Devi Mahalakshmi Namostute

Padmasana-Sthite Devi Parabrahma-Svarupini
Parameshi Jaganmata Mahalakshmi Namostute

Shvetambara-Dhare Devi Nanalankara-Bhushite
Jagatsthite Jaganmata Mahalakshmi Namostute`,
                    "Each verse salutes Mahalakshmi: great illusion, seated at the Shri seat and worshipped by the gods, holding conch, discus and mace. She rides Garuda, removes all sin and sorrow, grants success, wisdom, enjoyment and liberation, is without beginning or end, the primal power, and the mother of the world.",
                    "Mahalakshmi Ashtakam (Padma Purana, attributed to Indra)",
                ),
                item(
                    "Ya Kundendu Tushara Hara (Saraswati Stotra)",
                    "Saraswati",
                    "The well-known stotra describing Goddess Saraswati and praying for knowledge.",
                    `Ya Kundendu-Tushara-Hara-Dhavala Ya Shubhra-Vastravrita
Ya Vina-Vara-Danda-Mandita-Kara Ya Shveta-Padmasana
Ya Brahmachyuta-Shankara-Prabhritibhir Devaih Sada Vandita
Sa Mam Patu Sarasvati Bhagavati Nihshesha-Jadyapaha`,
                    "May Goddess Saraswati protect me. She is white as jasmine, the moon and snow, dressed in white, holding the vina, seated on a white lotus, always worshipped by Brahma, Vishnu and Shankara. May she remove all my ignorance.",
                    "Traditional Saraswati stotra",
                ),
                item(
                    "Devi Stuti: Ya Devi Sarvabhuteshu",
                    "Devi",
                    "Excerpt: selected stanzas of the Devi Stuti, praising the Goddess dwelling in all beings as many forms.",
                    `Ya Devi Sarvabhuteshu Vishnumayeti Shabdita
Namastasyai Namastasyai Namastasyai Namo Namah

Ya Devi Sarvabhuteshu Chetanetyabhidhiyate
Namastasyai Namastasyai Namastasyai Namo Namah

Ya Devi Sarvabhuteshu Buddhi-Rupena Samsthita
Namastasyai Namastasyai Namastasyai Namo Namah

Ya Devi Sarvabhuteshu Nidra-Rupena Samsthita
Namastasyai Namastasyai Namastasyai Namo Namah

Ya Devi Sarvabhuteshu Kshudha-Rupena Samsthita
Namastasyai Namastasyai Namastasyai Namo Namah`,
                    "To the Goddess who dwells in all beings as Vishnu's power of illusion, as consciousness, intelligence, sleep and hunger, we bow again and again.",
                    "Devi Mahatmya (Durga Saptashati), Chapter 5 (Devi Stuti)",
                ),
                item(
                    "Durge Smrita Harasi Bhitim",
                    "Durga",
                    "A verse from the Devi Mahatmya praising Durga as the remover of fear and poverty.",
                    `Durge Smrita Harasi Bhitim Asheshajantoh
Svasthaih Smrita Matim Ativa Shubham Dadasi
Daridrya-Duhkha-Bhaya-Harini Ka Tvadanya
Sarvopakara-Karanaya Sadardra-Chitta`,
                    "O Durga, when you are remembered you remove the fear of all beings, and when remembered by those at ease you give a most auspicious mind. Who but you, remover of poverty, sorrow and fear, has a heart always moved to help everyone?",
                    "Devi Mahatmya (Durga Saptashati) 4.17",
                ),
                item(
                    "Lalita Pancharatnam (Opening Verse)",
                    "Lalita Tripurasundari",
                    "Excerpt: the first verse of the five-verse hymn to Goddess Lalita.",
                    `Pratah Smarami Lalita-Vadanaravindam
Bimbadharam Prithula-Mauktika-Shobhi-Nasam
Akarna-Dirgha-Nayanam Mani-Kundalaadhyam
Mandasmitam Mrigamadojjvala-Phalabhagam`,
                    "In the morning I remember the lotus-like face of Lalita, her lips red as the bimba fruit, her nose adorned with a large pearl, her eyes long and reaching to her ears, and her radiant forehead marked with musk, wearing jewelled earrings and a gentle smile.",
                    "Lalita Pancharatnam, attributed to Adi Shankaracharya",
                ),
            ],
        },
        {
            name: "Shiva Stotras",
            description: "Hymns in praise of Lord Shiva.",
            items: [
                item(
                    "Shiva Panchakshara Stotram",
                    "Shiva",
                    "The five verses in which each syllable of Namah Shivaya begins one verse.",
                    `Nagendraharaya Trilochanaya Bhasmangaragaya Maheshvaraya
Nityaya Shuddhaya Digambaraya Tasmai Nakaraya Namah Shivaya

Mandakini-Salila-Chandana-Charchitaya Nandishvara-Pramathanatha-Maheshvaraya
Mandara-Pushpa-Bahu-Pushpa-Supujitaya Tasmai Makaraya Namah Shivaya

Shivaya Gauri-Vadanabja-Brinda-Suryaya Dakshadhvara-Nashakaya
Shri-Nilakanthaya Vrishadhvajaya Tasmai Shikaraya Namah Shivaya

Vasishtha-Kumbhodbhava-Gautamarya-Munindra-Devarchita-Shekharaya
Chandrarka-Vaishvanara-Lochanaya Tasmai Vakaraya Namah Shivaya

Yaksha-Svarupaya Jatadharaya Pinaka-Hastaya Sanatanaya
Divyaya Devaya Digambaraya Tasmai Yakaraya Namah Shivaya`,
                    "I bow to Shiva, who wears the king of serpents as a garland, is three-eyed, smeared with ash, eternal, pure and sky-clad. He is anointed with Ganga water and sandalwood, worshipped with flowers, the sun to the lotus face of Gauri, the destroyer of Daksha's sacrifice, blue-throated and bull-bannered. The five verses honour the five syllables Na, Ma, Shi, Va, Ya.",
                    "Shiva Panchakshara Stotram, attributed to Adi Shankaracharya",
                ),
                item(
                    "Shri Rudram Namaka (Opening Mantras)",
                    "Rudra",
                    "Excerpt: the opening mantras of the Rudra Prashna.",
                    `Om Namo Bhagavate Rudraya
Namaste Rudra Manyava Utota Ishave Namah
Namaste Astu Dhanvane Bahubhyam Uta Te Namah
Ya Ta Ishuh Shivatama Shivam Babhuva Te Dhanuh
Shiva Sharavya Ya Tava Taya No Rudra Mridaya`,
                    "Salutations to Rudra, to your anger and to your arrow, to your bow and to your arms. May the arrow and the bow in your hand be auspicious for us, and may you, O Rudra, show us kindness.",
                    "Taittiriya Samhita 4.5.1 (Shri Rudram)",
                ),
                item(
                    "Shiva Tandava Stotram (Opening Verse)",
                    "Shiva",
                    "Excerpt: the first verse of the Shiva Tandava Stotram, describing Shiva's cosmic dance.",
                    `Jata-Tavi-Gala-Jjala-Pravaha-Pavitasthale
Galevalambya Lambitam Bhujanga-Tunga-Malikam
Damad-Damad-Damad-Damanninadavad Damarvayam
Chakara Chanda-Tandavam Tanotu Nah Shivah Shivam`,
                    "On the neck, purified by the flow of water from the forest of his matted locks, Shiva wears a hanging garland of great serpents. With the drum sounding damad-damad, he performed the fierce Tandava dance. May Shiva grant us well-being.",
                    "Shiva Tandava Stotram, traditionally attributed to Ravana",
                ),
                item(
                    "Shiva Manasa Puja (Selected Verses)",
                    "Shiva",
                    "Excerpt: the first and fourth verses of the mental worship of Shiva.",
                    `Ratnaih Kalpitam Asanam Himajalaih Snanam Cha Divyambaram
Nanaratna-Vibhushitam Mrigamada-Modankitam Chandanam
Jati-Champaka-Bilva-Patra-Rachitam Pushpam Cha Dhupam Tatha
Dipam Deva Dayanidhe Pashupate Hritkalpitam Grihyatam

Atma Tvam Girija Matih Sahacharah Pranah Shariram Griham
Puja Te Vishayopabhoga-Rachana Nidra Samadhi-Sthitih
Sancharah Padayoh Pradakshina-Vidhih Stotrani Sarva Giro
Yad Yat Karma Karomi Tat Tad Akhilam Shambho Tavaradhanam`,
                    "In the mind I offer Shiva a jewelled seat, a bath of cool water, divine clothes, sandalwood, flowers, incense and a lamp. In the fourth verse the devotee says: You are my Self, Parvati is my intellect, my breath are your attendants, my body is your temple, my sleep is samadhi, my walking is circumambulation and all my words are hymns. Whatever I do is worship of you, O Shambho.",
                    "Shiva Manasa Puja, attributed to Adi Shankaracharya",
                ),
                item(
                    "Dvadasha Jyotirlinga Stotram",
                    "Shiva",
                    "The verse naming the twelve sacred Jyotirlingas of Shiva.",
                    `Saurashtre Somanatham Cha Shrishaile Mallikarjunam
Ujjayinyam Mahakalam Omkaram Amaleshvaram
Paralyam Vaidyanatham Cha Dakinyam Bhimashankaram
Setubandhe Tu Ramesham Nagesham Darukavane
Varanasyam Tu Vishvesham Tryambakam Gautamitate
Himalaye Tu Kedaram Ghushmesham Cha Shivalaye
Etani Jyotirlingani Sayam Pratah Pathen Narah
Saptajanma-Kritam Papam Smaranena Vinashyati`,
                    "The twelve are Somanatha, Mallikarjuna, Mahakala, Omkareshvara, Vaidyanatha, Bhimashankara, Rameshvara, Nageshvara, Vishvanatha, Tryambakeshvara, Kedarnath and Ghushmeshvara. It is said that remembering them morning and evening destroys the sins of seven births.",
                    "Dvadasha Jyotirlinga Stotram, attributed to Adi Shankaracharya",
                ),
            ],
        },
        {
            name: "Vishnu Stotras",
            description: "Hymns in praise of Lord Vishnu and his avatars.",
            items: [
                item(
                    "Vishnu Shodasha Nama Stotra",
                    "Vishnu",
                    "The sixteen names of Vishnu, each to be remembered in a particular situation of life.",
                    `Aushadhe Chintayet Vishnum Bhojane Cha Janardanam
Shayane Padmanabham Cha Vivahe Cha Prajapatim
Yuddhe Chakradharam Devam Pravase Cha Trivikramam
Narayanam Tanutyage Shridharam Priyasangame
Duhsvapne Smara Govindam Sankate Madhusudanam
Kanane Narasimham Cha Pavake Jalashayinam
Jalamadhye Varaham Cha Parvate Raghunandanam
Gamane Vamanam Chaiva Sarvakaryeshu Madhavam
Shodashaitani Namani Pratar Utthaya Yah Pathet
Sarva-Papa-Vinirmukto Vishnuloke Mahiyate`,
                    "Remember Vishnu as Vishnu when taking medicine, as Janardana while eating, as Padmanabha when sleeping, as Prajapati at a wedding, as Chakradhara in battle, as Trivikrama on a journey, as Narayana at death, as Shridhara in times of loved company, as Govinda after a bad dream, as Madhusudana in trouble, as Narasimha in a forest, as Jalashayin near fire, as Varaha in water, as Raghunandana on a mountain, as Vamana while walking and as Madhava in all tasks.",
                    "Traditional Vishnu Shodasha Nama Stotra",
                ),
                item(
                    "Shantakaram Bhujagashayanam",
                    "Vishnu",
                    "The dhyana shloka describing the peaceful form of Vishnu.",
                    `Shantakaram Bhujagashayanam Padmanabham Suresham
Vishvadharam Gaganasadrisham Meghavarnam Shubhangam
Lakshmikantam Kamalanayanam Yogibhirdhyanagamyam
Vande Vishnum Bhavabhayaharam Sarvalokaikanatham`,
                    "I bow to Vishnu, whose form is peaceful, who lies on the serpent, with the lotus in his navel, lord of the gods, the support of the universe, vast as the sky, cloud-coloured and beautiful of body. He is the consort of Lakshmi, lotus-eyed, reached by yogis in meditation, remover of the fear of worldly life and the one lord of all worlds.",
                    "Traditional Vishnu dhyana shloka",
                ),
                item(
                    "Rama Rameti Rameti",
                    "Rama (Vishnu)",
                    "The verse declaring that one chanting of Rama's name equals reciting the thousand names of Vishnu.",
                    `Rama Rameti Rameti Rame Rame Manorame
Sahasranama Tat Tulyam Rama Nama Varanane`,
                    "Shiva tells Parvati: I rejoice in Rama, Rama, Rama, the delight of the mind. Saying the name Rama once equals reciting the thousand names of Vishnu.",
                    "Padma Purana (concluding verse recited with the Vishnu Sahasranama)",
                ),
                item(
                    "Narayana Suktam (Opening Mantra)",
                    "Narayana",
                    "Excerpt: the first mantra of the Vedic hymn to Narayana.",
                    `Sahasra-Shirsham Devam Vishvaksham Vishva-Shambhuvam
Vishvam Narayanam Devam Aksharam Paramam Padam`,
                    "Narayana, the thousand-headed and all-seeing God, the source of well-being for the world, who is the universe itself, imperishable and the highest goal.",
                    "Narayana Sukta, Taittiriya Aranyaka (Mahanarayana Upanishad)",
                ),
                item(
                    "Achyutam Keshavam Rama Narayanam",
                    "Vishnu",
                    "A hymn that strings together many of Vishnu's names in praise.",
                    `Achyutam Keshavam Rama Narayanam
Krishna Damodaram Vasudevam Harim
Shridharam Madhavam Gopika-Vallabham
Janaki-Nayakam Ramachandram Bhaje`,
                    "I worship Achyuta, Keshava, Rama, Narayana, Krishna, Damodara, Vasudeva, Hari, Shridhara, Madhava, the beloved of the gopis, and Ramachandra, lord of Janaki. Every name is the same one Lord.",
                    "Traditional (Achyutashtakam tradition)",
                ),
            ],
        },
    ],
};
