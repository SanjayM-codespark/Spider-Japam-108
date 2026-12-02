const item = (title, deity, short_description, content, meaning, source) => ({
    title, deity, short_description, content, meaning, source,
});

module.exports = {
    name: "Bhajans",
    description: "Bhajans and kirtans.",
    subcategories: [
        {
            name: "Morning Bhajans",
            description: "Devotional songs to wake up to and begin the day.",
            items: [
                item(
                    "Venkateshwara Suprabhatam (Opening Verses)",
                    "Venkateshwara (Vishnu)",
                    "Excerpt: the opening verses of the morning hymn that wakes Lord Venkateshwara at Tirumala.",
                    `Kausalya Supraja Rama Purva Sandhya Pravartate
Uttishtha Narashardula Kartavyam Daivam Ahnikam
Uttishthottishtha Govinda Uttishtha Garudadhvaja
Uttishtha Kamalakanta Trailokyam Mangalam Kuru`,
                    "O Rama, son of Kausalya, the morning twilight is beginning. Arise, tiger among men, the day's duty to the Divine awaits. Arise, Govinda; arise, lord whose banner is Garuda; arise, beloved of Lakshmi, and bless the three worlds.",
                    "Sri Venkateshwara Suprabhatam, attributed to Prativadi Bhayankaram Annangaracharya; first line from Valmiki Ramayana 1.23.2",
                ),
                item(
                    "Ganesh Vandana (Ramacharitamanas)",
                    "Ganesha",
                    "A Ganesh invocation from the opening of Tulsidas's Ramacharitamanas.",
                    `Jo Sumirat Siddhi Hoi Gana-Nayaka Karibara-Badana
Karau Anugraha Soi Buddhi-Rasi Subha-Guna-Sadana`,
                    "May he whom to remember brings success, the leader of the Ganas with the elephant's face, treasury of wisdom and abode of auspicious qualities, show me his grace.",
                    "Ramacharitamanas of Tulsidas, Bala Kanda (invocation)",
                ),
                item(
                    "Om Jai Jagadish Hare",
                    "Vishnu",
                    "Excerpt: the first stanzas of the well-known aarti to Jagadish (Vishnu).",
                    `Om Jai Jagadish Hare, Swami Jai Jagadish Hare
Bhakta Jano Ke Sankat, Kshana Mein Door Kare
Om Jai Jagadish Hare

Jo Dhyave Phal Pave, Dukh Binase Man Ka
Swami Dukh Binase Man Ka
Sukh Sampati Ghar Aave, Kasht Mite Tan Ka
Om Jai Jagadish Hare

Mat Pita Tum Mere, Sharan Gahun Main Kiski
Swami Sharan Gahun Main Kiski
Tum Bin Aur Na Dooja, Aas Karun Main Jiski
Om Jai Jagadish Hare`,
                    "Victory to the Lord of the universe, who removes his devotees' troubles in an instant. One who meditates on him gains the fruit and loses the sorrow of the mind. He is mother and father, and the devotee has no other refuge or hope.",
                    "Aarti composed by Pandit Shraddha Ram Phillauri (c. 1870)",
                ),
                item(
                    "Prabhu Ji Tum Chandan Hum Pani",
                    "Rama (Supreme Lord)",
                    "A devotional bhajan in which the devotee is the water and the Lord is the sandalwood.",
                    `Prabhu Ji Tum Chandan Hum Pani
Jaake Ang Ang Baas Samani
Prabhu Ji Tum Ghan Ban Hum Mora
Jaise Chitvat Chand Chakora
Prabhu Ji Tum Dipak Hum Bati
Jaaki Jyoti Jale Din Rati
Prabhu Ji Tum Moti Hum Dhaga
Jaise Sonahi Milat Suhaga
Prabhu Ji Tum Swami Hum Dasa
Aisi Bhakti Kare Ravidasa`,
                    "Lord, you are the sandalwood and I am the water: your fragrance fills every part of me. You are the forest and I the peacock; you are the lamp and I the wick; you are the pearl and I the thread. Ravidas offers his devotion as your servant.",
                    "Bhajan of Sant Ravidas",
                ),
                item(
                    "Vaishnava Jana To",
                    "Vishnu",
                    "Excerpt: the opening verses of Narsinh Mehta's bhajan describing a true devotee.",
                    `Vaishnav Jan To Tene Kahiye Je
Peed Parayi Jane Re
Par Dukkhe Upkar Kare Toye
Man Abhimaan Na Aane Re

Sakal Lok Maan Sahune Vande
Nindaa Na Kare Keni Re
Vaach Kaachh Man Nishchal Raakhe
Dhan Dhan Janani Teni Re`,
                    "A true devotee of Vishnu is one who feels the pain of others, helps those who suffer without pride, respects everyone, speaks ill of no one and keeps speech, action and mind steady. Blessed is the mother of such a person.",
                    "Bhajan of Narsinh Mehta (15th century)",
                ),
            ],
        },
        {
            name: "Devotional Bhajans",
            description: "Bhajans and aartis in praise of the Lord at any time of day.",
            items: [
                item(
                    "Payo Ji Maine Ram Ratan Dhan Payo",
                    "Krishna and Rama",
                    "Meerabai's bhajan on finding the priceless wealth of the Lord's name.",
                    `Payo Ji Maine Ram Ratan Dhan Payo
Vastu Amolak Di Mere Satguru
Kar Kirpa Apnayo
Janam Janam Ki Punji Payi
Jag Mein Sabhi Khowayo
Kharache Nahi Koi Chor Na Leve
Dinhi Dinhi Badh Jayo
Sat Ki Nav Khevatiya Satguru
Bhavsagar Tar Aayo
Meera Ke Prabhu Giridhar Nagar
Harakh Harakh Jas Gayo`,
                    "I have found the wealth of the jewel of the Lord's name. My guru gave me this priceless gift in his grace. It is the capital of many births, which neither expense nor thief can touch, and which grows every day. The guru is the boatman of truth who carries me across the ocean of life.",
                    "Bhajan of Meerabai",
                ),
                item(
                    "Om Jai Shiv Omkara",
                    "Shiva",
                    "The aarti of Lord Shiva sung at the close of worship.",
                    `Om Jai Shiv Omkara, Swami Jai Shiv Omkara
Brahma Vishnu Sadashiv Ardhangi Dhara
Om Jai Shiv Omkara

Ekanan Chaturanan Panchanan Raje
Hansanan Garudasan Vrishvahan Saje
Om Jai Shiv Omkara

Do Bhuj Char Chaturbhuj Dasbhuj Ati Sohe
Tinon Roop Nirakhta Tribhuvan Jan Mohe
Om Jai Shiv Omkara

Akshamala Banmala Mundamala Dhari
Chandan Mrigmad Sohe Bhale Shashidhari
Om Jai Shiv Omkara

Shvetambar Pitambar Baghambar Ange
Sanakadik Brahmadik Bhootadik Sange
Om Jai Shiv Omkara

Kar Ke Madhya Kamandalu Chakra Trishuladhari
Sukhkari Dukhhari Jagpalan Kari
Om Jai Shiv Omkara

Brahma Vishnu Sadashiv Jaanat Aviveka
Pranavakshar Ke Madhye Ye Teenon Eka
Om Jai Shiv Omkara

Triguna Shiv Ki Aarti Jo Koi Nar Gave
Kahat Shivanand Swami Manvanchhit Phal Pave
Om Jai Shiv Omkara`,
                    "The aarti praises Shiva as the Omkara and the one beyond Brahma and Vishnu, who is seen in many forms: three-faced, five-faced, two-armed or ten-armed, adorned with rudraksha, forest garlands and the crescent moon. It ends by saying that one who sings it receives the fruit of what the heart desires.",
                    "Traditional aarti (closing verse names Shivananda Swami)",
                ),
                item(
                    "Hari Tum Haro Jan Ki Peer",
                    "Krishna (Hari)",
                    "Meerabai's prayer asking Hari to remove the suffering of his devotees.",
                    `Hari Tum Haro Jan Ki Bheer
Draupadi Ki Laaj Rakhi Tum Badhayo Chir
Bhakt Karan Roop Narahari Dharyo Aap Shareer
Hiranyakashyap Maar Leenho Dharyo Nahin Dheer
Boodta Gajraj Rakhyo Kiyo Baahar Neer
Das Meera Laal Giridhar Dukh Jahan Tahan Peer`,
                    "O Hari, remove the suffering of your devotees. You protected Draupadi's honour by lengthening her sari, took the form of Narasimha for your devotee and killed Hiranyakashipu, and saved the drowning elephant. Meera, servant of Giridhar, prays for the same help wherever pain is felt.",
                    "Bhajan of Meerabai",
                ),
                item(
                    "Aarti Kije Hanuman Lala Ki",
                    "Hanuman",
                    "The aarti of Hanuman that recounts his deeds in the service of Rama.",
                    `Aarti Kije Hanuman Lala Ki
Dusht Dalan Raghunath Kala Ki

Jake Bal Se Girivar Kanpe
Rog Dosh Jake Nikat Na Jhanke
Anjani Putra Maha Baldai
Santan Ke Prabhu Sada Sahai

De Bira Raghunath Pathaye
Lanka Jari Siya Sudhi Laye
Lanka So Kot Samudra Si Khai
Jaat Pavan Sut Bar Na Lai

Lanka Jari Asur Sanharey
Siya Ram Ji Ke Kaaj Sanvarey
Lakshman Murchit Pade Sakare
Aani Sanjivan Pran Ubare

Paithi Patal Tori Jam Kare
Ahiravan Ki Bhuja Ukhare
Baen Bhuja Asur Dal Maare
Dahine Bhuja Sab Sant Ubhare

Sur Nar Muni Aarti Utare
Jai Jai Jai Hanuman Ucchare
Kanchan Thar Kapur Lau Chhai
Aarti Karat Anjana Mai

Jo Hanuman Ji Ki Aarti Gave
Basi Baikunth Param Pad Pave
Lanka Vidhvans Kiyo Raghuraee
Tulsidas Swami Kirti Gaee`,
                    "The aarti honours Hanuman, the destroyer of the wicked and a servant of Rama. It recalls how he burned Lanka, found Sita, brought the Sanjivani herb to revive Lakshmana and defeated Ahiravana. One who sings it reaches the supreme abode.",
                    "Traditional aarti (closing verse names Tulsidas)",
                ),
                item(
                    "Prabhu Mero Avguna Chit Na Dharo",
                    "Krishna",
                    "Excerpt: Surdas's plea that the Lord overlook the devotee's faults.",
                    `Prabhu Mero Avguna Chit Na Dharo
Samdarshi Hai Naam Tiharo Chaho To Paar Karo
Ek Loha Pooja Mein Rakhat Ek Rahe Byadh Ghar Parayo
Paaras Ke Man Dwidha Nahi Hoye Dono Ek Kanchan Karo`,
                    "Lord, do not hold my faults against me. Your name is 'one who sees all as equal'. One piece of iron is kept in worship and another in a butcher's shop, but the philosopher's stone does not distinguish; it turns both to gold. In the same way, the Lord's grace makes the faulty devotee pure.",
                    "Bhajan of Surdas",
                ),
            ],
        },
        {
            name: "Krishna Bhajans",
            description: "Bhajans on the childhood, flute and love of Shri Krishna.",
            items: [
                item(
                    "Maiya Mori Main Nahin Makhan Khayo",
                    "Krishna",
                    "Surdas's bhajan in which child Krishna denies stealing butter to mother Yashoda.",
                    `Maiya Mori Main Nahin Makhan Khayo
Bhor Bhayo Gaiyan Ke Pache Madhuban Mohe Pathayo
Chaar Pahar Banshi Vat Bhatkyo Sanjh Paye Ghar Ayo
Main Balak Bahiyan Ko Chhoto Chhiko Kimi Kar Pavo
Yah Le Apni Lakut Kamariya Bahut Hi Nach Nachayo
Jiya Tere Bhed Kapat Jani Lini Mohe Jani Paraya
Surdas Tab Hans Di Jasoda Le Ur Kanth Lagayo`,
                    "Mother, I did not eat the butter! At dawn you sent me to the forest behind the cows; I wandered all day and came home at dusk. I am only a small child, how could I reach the shelf? Take your stick and blanket, you have made me dance too much! Yashoda understood his trick and, smiling, took him in her arms.",
                    "Bhajan of Surdas",
                ),
                item(
                    "Mere To Giridhar Gopal",
                    "Krishna",
                    "Meerabai's bhajan declaring Krishna her only beloved.",
                    `Mere To Giridhar Gopal Doosro Na Koi
Jaake Sir Mor Mukut Mero Pati Soi
Chhadi Di Kul Ki Kaan Kya Karihe Koi
Santan Dig Baithi Baithi Lok Laaj Khoi
Asuvan Jal Sinchi Sinchi Prem Beli Boi
Ab To Bel Phail Gayi Aanand Phal Hoi
Bhagat Dekhi Raji Hui Jagat Dekhi Roi
Dasi Meera Giridhar Prabhu Tarahu Ab Moi`,
                    "For me there is only Giridhar Gopal and no one else: the one with the peacock crown is my husband. I have given up family honour; what can anyone do to me? Sitting with the saints I lost my worldly shame. I watered the vine of love with my tears, and now it has spread and given the fruit of bliss. Meera, his servant, begs him to carry her across.",
                    "Bhajan of Meerabai",
                ),
                item(
                    "Jaya Radha Madhava",
                    "Radha and Krishna",
                    "A traditional kirtan praising Radha-Madhava, dweller of the groves of Vrindavan.",
                    `Jaya Radha Madhava Jaya Kunja Bihari
Jaya Gopijana Vallabha Jaya Giri Vara Dhari
Yashoda Nandana Braja Janaranjana
Yamuna Tira Vana Chari`,
                    "Glory to Radha and Madhava, who wanders in the groves; beloved of the gopis, lifter of the great mountain, son of Yashoda, delight of the people of Braja, who roams along the banks of the Yamuna.",
                    "Traditional Vaishnava kirtan",
                ),
                item(
                    "Bhaje Vrajaika Mandanam (Krishnashtakam, Opening Verse)",
                    "Krishna",
                    "Excerpt: the first verse of Krishnashtakam, praising Krishna as the jewel of Vraja.",
                    `Bhaje Vrajaika-Mandanam Samasta-Papa-Khandanam
Svabhakta-Chitta-Ranjanam Sadaiva Nanda-Nandanam
Supincha-Guccha-Mastakam Sunada-Venu-Hastakam
Anangaranga-Sagaram Namami Krishna-Nagaram`,
                    "I worship the one jewel of Vraja, who destroys all sin, delights the hearts of his devotees and is always the beloved son of Nanda. He wears a peacock-feather crest and holds a flute of sweet sound. I bow to Krishna, the ocean of love.",
                    "Krishnashtakam, attributed to Adi Shankaracharya",
                ),
                item(
                    "Shri Krishna Govinda Hare Murare",
                    "Krishna",
                    "A short kirtan of the names Krishna, Govinda, Hare, Murari, Narayana and Vasudeva.",
                    `Shri Krishna Govinda Hare Murare
He Natha Narayana Vasudeva
Govinda Damodara Madhaveti`,
                    "O Krishna, Govinda, Hare, Murari, O Lord Narayana, Vasudeva, I call on you by your names Govinda, Damodara and Madhava. Repeating the names is itself the prayer.",
                    "Traditional devotional bhajan",
                ),
            ],
        },
        {
            name: "Rama Bhajans",
            description: "Bhajans praising Shri Rama and Sita.",
            items: [
                item(
                    "Shri Ramachandra Kripalu Bhajmana",
                    "Rama",
                    "Excerpt: the main stanzas of Tulsidas's Ram Stuti from the Vinaya Patrika.",
                    `Shri Ramachandra Kripalu Bhaju Man Haran Bhava Bhaya Darunam
Navakanja Lochana Kanja Mukha Kara Kanja Pada Kanjarunam

Kandarpa Aganita Amita Chhavi Nava Nila Neeraja Sundaram
Pattapita Manahu Tadita Ruchi Suchi Naumi Janaka Sutavaram

Bhaju Dina Bandhu Dinesha Danava Daitya Vansha Nikandanam
Raghunanda Anandakanda Kaushala Chanda Dasharatha Nandanam

Siramukuta Kundala Tilaka Charu Udaru Anga Vibhushanam
Ajanubhuja Sara Chapa Dhara Sangrama Jita Khara Dushanam

Iti Vadati Tulasidasa Shankara Shesha Muni Mana Ranjanam
Mama Hridaya Kanja Nivasa Kuru Kamadi Khala Dala Ganjanam`,
                    "O mind, worship the merciful Shri Ramachandra, remover of the terrible fear of worldly existence, with eyes, face, hands and feet like fresh lotuses. His beauty surpasses countless Cupids, and he is dark as a new rain cloud, clothed in yellow. Tulsidas prays: may Rama, who delights Shiva, Shesha and the sages, live in the lotus of my heart and destroy lust and the other enemies within.",
                    "Vinaya Patrika of Tulsidas",
                ),
                item(
                    "Raghupati Raghava Raja Ram",
                    "Rama and Sita",
                    "The much-loved Ram dhun in praise of Rama and Sita.",
                    `Raghupati Raghava Raja Ram
Patita Pavana Sita Ram
Sundara Vigraha Meghashyam
Ganga Tulasi Shaligram
Bhadragirisha Ramdas
Bhaktajanapriya Santa Charan
Sita Ram Sita Ram
Bhaj Pyare Tu Sita Ram`,
                    "Rama, lord of the Raghus and king, redeemer of the fallen, with his lovely cloud-dark form, whose devotees love Ganga, Tulasi and the Shaligram stone. Worship Sita and Rama, dear one.",
                    "Traditional devotional bhajan",
                ),
                item(
                    "Mangal Bhavan Amangal Hari",
                    "Rama",
                    "A famous verse from the Ramacharitamanas praising Rama as the home of auspiciousness.",
                    `Mangal Bhavan Amangal Hari
Dravahu Su Dasaratha Ajira Bihari`,
                    "May Rama, abode of auspiciousness and remover of the inauspicious, who plays in the courtyard of King Dasharatha, show his grace on us.",
                    "Ramacharitamanas of Tulsidas, Bala Kanda",
                ),
                item(
                    "Mangalam Kosalendraya",
                    "Rama",
                    "A traditional Mangalam verse wishing auspiciousness to Rama, sung at the end of Rama worship.",
                    `Mangalam Kosalendraya Mahaniya Gunabdhaye
Chakravarti Tanujaya Sarvabhaumaya Mangalam`,
                    "May there be auspiciousness for the lord of Kosala, an ocean of praiseworthy qualities; for the son of the emperor, the ruler of all the earth.",
                    "Traditional Rama mangalam",
                ),
                item(
                    "Ramaya Ramabhadraya",
                    "Rama",
                    "A short salutation to Rama in his many names.",
                    `Ramaya Ramabhadraya Ramachandraya Vedhase
Raghunathaya Nathaya Sitayah Pataye Namah`,
                    "Salutations to Rama, Ramabhadra and Ramachandra, the creator, lord of the Raghus, lord of all and the husband of Sita.",
                    "Rama Raksha Stotra (final verse)",
                ),
            ],
        },
        {
            name: "Festival Bhajans",
            description: "Aartis and bhajans sung on festivals such as Ganesh Chaturthi, Navaratri, Diwali and Janmashtami.",
            items: [
                item(
                    "Jai Ganesh Jai Ganesh Deva",
                    "Ganesha",
                    "The Ganesh aarti sung on Ganesh Chaturthi.",
                    `Jai Ganesh Jai Ganesh Jai Ganesh Deva
Mata Jaki Parvati Pita Mahadeva

Ek Dant Dayavant Char Bhuja Dhari
Mathe Sindoor Sohe Mushak Sawari

Andhan Ko Aankh Det Kodhin Ko Kaya
Banjhan Ko Putra Det Nirdhan Ko Maya

Haar Chadhe Phool Chadhe Aur Chadhe Meva
Ladduan Ka Bhog Lage Sant Kare Seva

Dinan Ki Laj Rakho Shambhu Sut Vari
Manorath Ko Purn Karo Jaun Balihari`,
                    "Glory to Ganesha, whose mother is Parvati and whose father is Mahadeva. He has one tusk, four arms and a vermilion-marked forehead and rides a mouse. He gives sight to the blind, a body to the leper, a child to the childless and wealth to the poor.",
                    "Traditional Ganesh aarti",
                ),
                item(
                    "Om Jai Lakshmi Mata",
                    "Lakshmi",
                    "The aarti of Goddess Lakshmi, sung on Diwali and Fridays.",
                    `Om Jai Lakshmi Mata Maiya Jai Lakshmi Mata
Tumko Nishdin Sevat Hari Vishnu Vidhata

Uma Rama Brahmani Tum Hi Jag Mata
Surya Chandrama Dhyavat Narad Rishi Gata

Durga Rup Niranjani Sukh Sampati Data
Jo Koi Tumko Dhyavat Riddhi Siddhi Dhan Pata`,
                    "Glory to Mother Lakshmi, served day and night by Vishnu and Brahma. As Uma, Rama and Brahmani you are the Mother of the world, meditated on by the Sun, the Moon and Narada. You are the stainless Durga, giver of happiness and wealth; one who meditates on you gains success and prosperity.",
                    "Traditional aarti (Diwali and Lakshmi Puja)",
                ),
                item(
                    "Jai Ambe Gauri",
                    "Durga (Ambe Gauri)",
                    "The aarti of Goddess Ambe, sung during Navaratri.",
                    `Jai Ambe Gauri Maiya Jai Shyama Gauri
Tumko Nishdin Dhyavat Hari Brahma Shivri

Mang Sindoor Virajat Tiko Mrigmad Ko
Ujjwal Se Dou Naina Chandravadan Niko

Kanak Saman Kalevar Raktambar Raje
Raktapushp Gal Mala Kanthan Par Saje

Kehari Vahan Rajat Khadag Khappar Dhari
Sur Nar Muni Jan Sevat Tinke Dukh Hari

Shumbh Nishumbh Vidare Mahishasur Ghati
Dhumra Vilochan Naina Nishdin Madmati

Chandmund Sanhare Shonit Beej Hare
Madhu Kaitabh Dou Mare Sur Bhayahin Kare

Shri Ambe Ji Ki Aarti Jo Koi Nar Gave
Kahat Shivanand Swami Sukh Sampati Pave`,
                    "Glory to Mother Ambe Gauri, meditated on day and night by Vishnu, Brahma and Shiva. The aarti describes her golden form, red garments, red flowers, her lion, her sword and bowl, and her victories over Shumbha, Nishumbha, Mahishasura, Chanda, Munda, Raktabija and Madhu and Kaitabha. Those who sing it receive happiness and prosperity.",
                    "Traditional aarti (Navaratri)",
                ),
                item(
                    "Aarti Kunj Bihari Ki",
                    "Krishna",
                    "Excerpt: the opening stanzas of the aarti of Krishna sung on Janmashtami.",
                    `Aarti Kunj Bihari Ki
Shri Girdhar Krishna Murari Ki

Gale Mein Baijanti Mala
Bajave Murli Madhur Bala
Shravan Mein Kundal Jhalkala
Nand Ke Anand Nandlala

Gagan Sam Ang Kanti Kali
Radhika Chamak Rahi Aali
Latan Mein Thadhe Banmali
Bhramar Si Alak Kasturi Tilak

Aarti Kunj Bihari Ki
Shri Girdhar Krishna Murari Ki`,
                    "We offer aarti to Krishna of the groves, holder of the mountain, who wears the Vaijayanti garland and plays the flute sweetly, with earrings that shine and the joy of Nanda. His body is dark like the sky, and Radha shines beside him.",
                    "Traditional Krishna aarti (Janmashtami)",
                ),
                item(
                    "Jai Lakshmi Ramana (Satyanarayan Aarti)",
                    "Vishnu (Satyanarayan)",
                    "Excerpt: the opening stanzas of the aarti sung after the Satyanarayan Puja.",
                    `Jai Lakshmi Ramana, Swami Jai Lakshmi Ramana
Satyanarayan Swami, Jan Pataka Harana
Jai Lakshmi Ramana

Ratna Jatit Singhasan, Adbhut Chhavi Raje
Narad Kahat Niranjan, Ghanta Dhun Baje
Jai Lakshmi Ramana`,
                    "Glory to Lakshmi's lord, Satyanarayan, remover of the sins of his devotees. He sits on a jewelled throne with wonderful beauty while Narada praises the stainless one and the bells ring.",
                    "Traditional aarti (Satyanarayan Puja)",
                ),
            ],
        },
    ],
};
