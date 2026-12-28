/**
 * The standard pooja guides: one for every weekday, so every day has at least
 * one, plus the monthly and yearly observances. Written to
 * seeders/data/pooja-guides.json by scripts/build-pooja-data.js and loaded by
 * scripts/seed-pooja.js. Add a line here, run the build, then the seed, to add one.
 */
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

module.exports = { OBSERVANCES };
