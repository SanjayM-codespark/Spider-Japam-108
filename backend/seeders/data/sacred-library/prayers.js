const item = (title, deity, short_description, content, meaning, source) => ({
    title, deity, short_description, content, meaning, source,
});

module.exports = {
    name: "Prayers",
    description: "Prayers for every part of the day and every stage of worship.",
    subcategories: [
        {
            name: "Morning Prayers",
            description: "Prayers to begin the day with clarity and surrender.",
            items: [
                item(
                    "Pratah Smarana Stotram",
                    "Brahman (the Supreme Self)",
                    "The three morning verses of remembrance of the Self, traditionally attributed to Adi Shankaracharya.",
                    `Pratah Smarami Hridi Samsphuradatmatattvam
Sachchitsukham Paramahamsagatim Turiyam
Yat Svapnajagarasushuptam Avaiti Nityam
Tad Brahma Nishkalam Aham Na Cha Bhutasanghah

Pratar Bhajami Manasam Vachasam Agamyam
Vacho Vibhanti Nikhila Yad Anugrahena
Yan Neti Neti Vachanair Nigama Avochuh
Tam Devadevam Ajam Achyutam Ahur Agryam

Pratar Namami Tamasah Param Arkavarnam
Purnam Sanatana-Padam Purushottamakhyam
Yasminn Idam Jagad Ashesham Asheshamurtau
Rajjvam Bhujangama Iva Pratibhasitam Vai`,
                    "In the morning I remember the Self shining within the heart: being, consciousness and bliss, the fourth state that witnesses waking, dream and deep sleep. That is the partless Brahman, and I am not the collection of elements. I worship the one beyond mind and speech, who is the first of the gods, unborn and unfailing, and I bow to the Supreme beyond darkness, in whom the whole world appears like a snake in a rope.",
                    "Pratah Smarana Stotram, attributed to Adi Shankaracharya",
                ),
                item(
                    "Hiranmayena Patrena",
                    "Surya (Pushan)",
                    "A Vedic prayer asking the Sun to lift the golden veil covering the face of truth.",
                    `Hiranmayena Patrena Satyasyapihitam Mukham
Tat Tvam Pushann Apavrinu Satyadharmaya Drishtaye`,
                    "The face of truth is covered by a golden disc. O Pushan (Sun), uncover it so that I, who follow truth, may see it.",
                    "Isha Upanishad 15",
                ),
                item(
                    "Agnim Ile Purohitam",
                    "Agni",
                    "The first mantra of the Rigveda, a morning prayer to Agni, the divine priest.",
                    `Agnim Ile Purohitam
Yajnasya Devam Ritvijam
Hotaram Ratnadhatamam`,
                    "I praise Agni, the household priest, the divine minister of the sacrifice, the one who calls the gods and bestows the greatest treasure.",
                    "Rigveda 1.1.1",
                ),
                item(
                    "Buddhir Balam Yasho Dhairyam",
                    "Hanuman",
                    "A verse to remember Hanuman in the morning for strength, courage and clear speech.",
                    `Buddhir Balam Yasho Dhairyam
Nirbhayatvam Arogata
Ajadyam Vak-Patutvam Cha
Hanumat-Smaranad Bhavet`,
                    "By remembering Hanuman one gains intelligence, strength, fame, courage, fearlessness, health, freedom from dullness and eloquence of speech.",
                    "Traditional Hanuman prayer",
                ),
                item(
                    "Akhanda Mandalakaram (Guru Vandana)",
                    "Guru",
                    "A verse of gratitude to the guru who reveals the Supreme.",
                    `Akhanda-Mandalakaram Vyaptam Yena Characharam
Tat Padam Darshitam Yena Tasmai Shri Gurave Namah`,
                    "I bow to the guru who showed me the state that pervades the entire universe of moving and unmoving beings, whole and undivided.",
                    "Guru Gita (Skanda Purana)",
                ),
            ],
        },
        {
            name: "Evening Prayers",
            description: "Prayers for sunset, lamp-lighting and the close of the day.",
            items: [
                item(
                    "Namo Brahmanya Devaya",
                    "Krishna (Govinda)",
                    "A salutation to Krishna as the well-wisher of cows, Brahmins and the world.",
                    `Namo Brahmanya-Devaya Go-Brahmana-Hitaya Cha
Jagad-Dhitaya Krishnaya Govindaya Namo Namah`,
                    "I bow again and again to Krishna and Govinda, the God of those who know Brahman, who works for the good of cows, the learned and the whole world.",
                    "Vishnu Purana 1.19.65",
                ),
                item(
                    "Karpura Gauram",
                    "Shiva",
                    "The verse sung during aarti, describing Shiva as white as camphor and compassionate.",
                    `Karpura-Gauram Karunavataram
Samsara-Saram Bhujagendra-Haram
Sada Vasantam Hridayaravinde
Bhavam Bhavani-Sahitam Namami`,
                    "I bow to Shiva with Bhavani, white as camphor, the embodiment of compassion, the essence of the world, wearing the king of serpents as a garland and always dwelling in the lotus of the heart.",
                    "Traditional Shiva aarti verse",
                ),
                item(
                    "Mangalam Bhagavan Vishnu",
                    "Vishnu",
                    "An auspicious verse sung at the end of an evening aarti.",
                    `Mangalam Bhagavan Vishnuh
Mangalam Garudadhvajah
Mangalam Pundarikaksho
Mangalaya Tano Harih`,
                    "May Lord Vishnu be auspicious, may the one with the Garuda banner be auspicious, may the lotus-eyed be auspicious. May Hari be a source of auspiciousness for us.",
                    "Traditional Mangalashasana verse",
                ),
                item(
                    "Mantra Hinam Kriya Hinam",
                    "Parameshvara",
                    "A prayer asking forgiveness for any mistakes in the day's worship.",
                    `Mantra-Hinam Kriya-Hinam
Bhakti-Hinam Maheshvara
Yat Pujitam Maya Deva
Paripurnam Tad Astu Me`,
                    "O Lord, whatever worship I did without proper mantra, action or devotion, may it be complete by your grace.",
                    "Traditional puja-completion prayer",
                ),
                item(
                    "Deepo Jyoti Parabrahma",
                    "Deepa Lakshmi",
                    "A verse that sees the evening lamp as the Supreme Brahman.",
                    `Deepo Jyotih Param Brahma
Deepo Jyotir Janardanah
Deepo Harati Me Papam
Sandhya-Dipo Namo'stu Te`,
                    "The lamp is the light of the Supreme, the lamp is the light of Janardana. May the lamp remove my sins. I bow to you, the lamp of the evening.",
                    "Traditional evening prayer",
                ),
            ],
        },
        {
            name: "Universal Prayers",
            description: "Prayers addressed to the one Divine under all names.",
            items: [
                item(
                    "Tvameva Mata Cha Pita Tvameva",
                    "Universal Prayer",
                    "A heartfelt prayer that calls the Divine mother, father, friend, knowledge and wealth.",
                    `Tvameva Mata Cha Pita Tvameva
Tvameva Bandhush Cha Sakha Tvameva
Tvameva Vidya Dravinam Tvameva
Tvameva Sarvam Mama Deva Deva`,
                    "You alone are my mother and my father, you alone are my relative and my friend, you alone are my knowledge and my wealth. You are everything to me, O God of gods.",
                    "Traditional devotional prayer",
                ),
                item(
                    "Sarveshaam Svastir Bhavatu",
                    "Universal Prayer",
                    "A shanti prayer for the well-being, peace, fulfilment and auspiciousness of all.",
                    `Om Sarveshaam Svastir Bhavatu
Sarveshaam Shantir Bhavatu
Sarveshaam Purnam Bhavatu
Sarveshaam Mangalam Bhavatu`,
                    "May there be well-being for all, peace for all, fulfilment for all and auspiciousness for all.",
                    "Traditional Shanti prayer",
                ),
                item(
                    "Akashat Patitam Toyam",
                    "Universal Prayer",
                    "A verse saying that worship offered to any god reaches the one Supreme.",
                    `Akashat Patitam Toyam
Yatha Gachchhati Sagaram
Sarva-Deva-Namaskarah
Keshavam Prati Gachchhati`,
                    "As water falling from the sky flows into the ocean, so the salutation offered to any god reaches Keshava, the one Supreme.",
                    "Traditional devotional prayer",
                ),
                item(
                    "Ekam Sad Vipra Bahudha Vadanti",
                    "Universal Prayer",
                    "The Vedic declaration that the One Truth is called by many names.",
                    `Indram Mitram Varunam Agnim Ahur
Atho Divyah Sa Suparno Garutman
Ekam Sad Vipra Bahudha Vadanty
Agnim Yamam Matarishvanam Ahuh`,
                    "They call it Indra, Mitra, Varuna and Agni, and it is the divine bird Garutman. The Truth is one, and the wise call it by many names: Agni, Yama and Matarishvan.",
                    "Rigveda 1.164.46",
                ),
                item(
                    "Namaste Sate Te Jagat Karanaya",
                    "Brahman",
                    "A hymn of salutation to the Supreme as the cause of the universe, pure being and consciousness.",
                    `Namaste Sate Te Jagat-Karanaya
Namaste Chite Sarva-Lokashrayaya
Namo'dvaita-Tattvaya Mukti-Pradaya
Namo Brahmane Vyapine Shashvataya`,
                    "I bow to you, the real, the cause of the universe. I bow to you, pure consciousness, refuge of all worlds. I bow to the non-dual truth who grants liberation, to the all-pervading and eternal Brahman.",
                    "Traditional Brahma stotra (commonly cited from the Mahanirvana Tantra)",
                ),
            ],
        },
        {
            name: "Gratitude Prayers",
            description: "Prayers of thanks for food, nature and the grace of the Divine.",
            items: [
                item(
                    "Yat Karoshi Yad Ashnasi",
                    "Krishna",
                    "Krishna's instruction to offer everything one does, eats and gives to him.",
                    `Yat Karoshi Yad Ashnasi
Yaj Juhoshi Dadasi Yat
Yat Tapasyasi Kaunteya
Tat Kurushva Madarpanam`,
                    "O son of Kunti, whatever you do, eat, offer, give or practise in austerity, do it as an offering to me.",
                    "Bhagavad Gita 9.27",
                ),
                item(
                    "Aham Vaishvanaro Bhutva",
                    "Vaishvanara (Divine Fire)",
                    "Krishna's verse that reminds us the Lord is the fire of digestion in every living being, spoken before meals.",
                    `Aham Vaishvanaro Bhutva
Praninam Deham Ashritah
Pranapana-Samayuktah
Pachamy Annam Chaturvidham`,
                    "I become the digestive fire in the bodies of all living beings and, joined with the in- and out-breath, I digest the four kinds of food. It reminds us to eat with thanks.",
                    "Bhagavad Gita 15.14",
                ),
                item(
                    "Mata Bhumih Putro Aham Prithivyah",
                    "Bhumi Devi",
                    "A verse from the Bhumi Sukta expressing gratitude to Mother Earth.",
                    `Mata Bhumih Putro Aham Prithivyah
Parjanyah Pita Sa U Nah Pipartu`,
                    "The Earth is my mother and I am her son. May Parjanya, the rain, who is my father, also nourish us.",
                    "Atharvaveda 12.1.12 (Bhumi Sukta)",
                ),
                item(
                    "Tvadiyam Vastu Govinda",
                    "Govinda (Vishnu)",
                    "A verse of offering that returns every possession to the Lord who gave it.",
                    `Tvadiyam Vastu Govinda
Tubhyam Eva Samarpaye
Grihana Sumukho Bhutva
Prasida Parameshvara`,
                    "O Govinda, what is yours I offer back to you alone. Accept it with a pleased face, O Supreme Lord, and be gracious.",
                    "Traditional devotional prayer",
                ),
                item(
                    "Yasya Smritya Cha Namoktya",
                    "Achyuta (Vishnu)",
                    "The verse recited at the end of worship, thanking the Lord who makes up any shortfall.",
                    `Yasya Smritya Cha Namoktya
Tapo-Yajna-Kriyadishu
Nyunam Sampurnatam Yati
Sadyo Vande Tam Achyutam`,
                    "By remembering whom, and by saying whose name, any deficiency in austerity, sacrifice or ritual is made complete at once, I bow to that Achyuta.",
                    "Traditional ritual-completion verse",
                ),
            ],
        },
        {
            name: "Peace Prayers",
            description: "Vedic prayers for harmony between people and fearlessness in the world.",
            items: [
                item(
                    "Svasti Prajabhyah Paripalayantam",
                    "Universal Prayer",
                    "A Svasti Vachana praying for good rulers and the welfare of all people.",
                    `Svasti Prajabhyah Paripalayantam
Nyayena Margena Mahim Mahishah
Go-Brahmanebhyah Shubham Astu Nityam
Lokah Samastah Sukhino Bhavantu`,
                    "May the rulers protect the people by the path of justice. May there always be well-being for cows and the learned. May all the worlds be happy.",
                    "Traditional Svasti Vachana",
                ),
                item(
                    "Mitrasya Ma Chakshusha",
                    "Universal Prayer",
                    "A Yajurveda prayer to see every being with a friend's eye.",
                    `Mitrasya Ma Chakshusha Sarvani Bhutani Samikshantam
Mitrasyaham Chakshusha Sarvani Bhutani Samikshe
Mitrasya Chakshusha Samikshamahe`,
                    "May all beings look at me with the eye of a friend. May I look at all beings with the eye of a friend. May we look at one another with the eye of a friend.",
                    "Shukla Yajurveda 36.18",
                ),
                item(
                    "Sam Gachchhadhvam (Samjnana Sukta)",
                    "Universal Prayer",
                    "Excerpt: Rigveda verses praying that people walk, speak and think together in harmony.",
                    `Sam Gachchhadhvam Sam Vadadhvam
Sam Vo Manamsi Janatam
Deva Bhagam Yatha Purve
Samjanana Upasate

Samano Mantrah Samitih Samani
Samanam Manah Saha Chittam Esham
Samanam Mantram Abhimantraye Vah
Samanena Vo Havisha Juhomi

Samani Va Akutih Samana Hridayani Vah
Samanam Astu Vo Mano Yatha Vah Susahasati`,
                    "Move together, speak together, let your minds be in harmony, as the gods of old shared their portions in unity. May your purpose be one, your assembly one, your hearts one and your thoughts one, so that you may live happily together.",
                    "Rigveda 10.191.2-4",
                ),
                item(
                    "Yato Yatah Sameehase",
                    "Universal Prayer",
                    "A Vedic prayer for fearlessness for all people and animals.",
                    `Yato Yatah Sameehase Tato No Abhayam Kuru
Sham Nah Kuru Prajabhyo Abhayam Nah Pashubhyah`,
                    "From wherever you go, grant us fearlessness. Grant peace to all our people and fearlessness to our animals.",
                    "Shukla Yajurveda 36.22",
                ),
                item(
                    "Om Sham No Mitrah Sham Varunah",
                    "Mitra, Varuna, Aryaman, Indra, Brihaspati and Vishnu",
                    "The Shanti Patha that opens the Taittiriya Upanishad, praying for peace from the gods.",
                    `Om Sham No Mitrah Sham Varunah
Sham No Bhavatv Aryama
Sham Na Indro Brihaspatih
Sham No Vishnur Urukramah
Namo Brahmane Namaste Vayo
Tvam Eva Pratyaksham Brahmasi
Om Shantih Shantih Shantih`,
                    "May Mitra, Varuna, Aryaman, Indra, Brihaspati and the wide-striding Vishnu be peaceful to us. Salutations to Brahman and to you, Vayu, who are the visible Brahman.",
                    "Taittiriya Upanishad 1.1.1 (Shikshavalli)",
                ),
            ],
        },
        {
            name: "Daily Worship Prayers",
            description: "Traditional verses used in the steps of daily puja.",
            items: [
                item(
                    "Shodashopachara Puja Namavali",
                    "Ishta Devata (chosen deity)",
                    "The sixteen offerings of daily puja, each recited with Samarpayami.",
                    `Dhyayami (Meditation)
Avahayami (Invocation)
Asanam Samarpayami (Seat)
Padyam Samarpayami (Water for the feet)
Arghyam Samarpayami (Water for the hands)
Achamaniyam Samarpayami (Water for sipping)
Snanam Samarpayami (Bath)
Vastram Samarpayami (Clothes)
Yajnopavitam Samarpayami (Sacred thread)
Gandham Samarpayami (Sandalwood paste)
Pushpam Samarpayami (Flowers)
Dhupam Aghrapayami (Incense)
Dipam Darshayami (Lamp)
Naivedyam Nivedayami (Food offering)
Mangala Neerajanam Samarpayami (Aarti)
Pradakshina Namaskaran Samarpayami (Circumambulation and bow)`,
                    "The steps of puja treat the deity as an honoured guest: welcoming, seating, washing, clothing, adorning and feeding, then waving the lamp. Reciting them with devotion turns daily worship into a loving offering.",
                    "Traditional puja vidhi",
                ),
                item(
                    "Prana Ahuti (Naivedya Mantras)",
                    "Brahman",
                    "The five breath-offerings made when offering food to the deity.",
                    `Om Pranaya Svaha
Om Apanaya Svaha
Om Vyanaya Svaha
Om Udanaya Svaha
Om Samanaya Svaha
Om Brahmane Svaha`,
                    "The food is offered to the five life-breaths (prana, apana, vyana, udana and samana) and to Brahman, so the meal becomes a sacrifice offered within the body.",
                    "Traditional Naivedya mantras",
                ),
                item(
                    "Mantra Pushpam (Opening)",
                    "Brahman (Water, Moon and Fire)",
                    "Excerpt: the opening mantra of the Vedic flower offering, said at the end of worship.",
                    `Om Yo'pam Pushpam Veda
Pushpavan Prajavan Pashuman Bhavati
Chandrama Va Apam Pushpam
Pushpavan Prajavan Pashuman Bhavati
Ya Evam Veda`,
                    "One who knows the flower of the waters becomes rich in flowers, in children and in cattle. The moon is the flower of the waters. One who knows this becomes thus blessed.",
                    "Taittiriya Aranyaka (Mantra Pushpam)",
                ),
                item(
                    "Pradakshina Shloka",
                    "Ishta Devata (chosen deity)",
                    "The verse recited while walking around the deity or the sacred plant.",
                    `Yani Kani Cha Papani
Brahmahatyadikani Cha
Tani Tani Pranashyanti
Pradakshina Pade Pade`,
                    "Whatever sins there are, even those as grave as killing a Brahmin, are destroyed at every step of the circumambulation.",
                    "Traditional Pradakshina verse",
                ),
                item(
                    "Visarjana Mantra",
                    "Ishta Devata (chosen deity)",
                    "The verse for bidding farewell to the deity at the end of worship.",
                    `Yanti Deva-Ganah Sarve
Pujam Adaya Parthivim
Ishta-Kama-Prasiddhyartham
Punar Agamanaya Cha`,
                    "May all the gods, having accepted the worship offered, return to their homes, and come again to fulfil our righteous wishes.",
                    "Traditional Visarjana verse",
                ),
            ],
        },
    ],
};
