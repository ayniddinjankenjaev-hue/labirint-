const SHEET_URL = "https://script.google.com/macros/s/AKfycbxlnj3NFRWQdA66xN4ts93UvuTsh-79u7MofwvvyX0xXt4GjXCOE67HLYT3RNNa2d6R/exec"; 

let appData = {
    settings: {
        tournamentName: "1-SONLI INTELLEKTUAL TURNIR",
        kvest: "ON",
        blits: "ON",
        pole: "ON",
        millioner: "ON"
    },
    kvest: [
        { type: "text", image: "", question: "U o'ziniki, lekin undan boshqalar o'zidan ko'ra ko'proq foydalanadi. Bu nima?", answer: "ISM" },
        { type: "options", image: "", question: "Qaysi tarixiy shaxs 'Kuch adolatdadir' shiorini ilgari surgan?", options: ["Jaloliddin Manguberdi", "Amir Temur", "Mirzo Ulug'bek"], correct: 1 }
    ],
    blits: [
        { question: "O'zbekistonning eng baland cho'qqisi qaysi?", options: ["Hazrati Sulton", "Chimyon", "Bobotog'"], correct: 0 },
        { question: "Shaxmat taxtasida nechta katak bor?", options: ["32 ta", "64 ta", "100 ta"], correct: 1 },
        { question: "Qaysi sayyora Quyoshga eng yaqin?", options: ["Venera", "Mars", "Merkuriy"], correct: 2 }
    ],
    pole: [
        { question: "Qadimgi Misr hukmdorlarining unvoni nima?", answer: "FIRAVN" },
        { question: "Dunyodagi eng katta okean nomi?", answer: "TINCH" }
    ],
    millioner: [
        { question: "Bir sutkada necha daqiqa bor?", options: ["1200", "1440", "1600", "2400"], correct: 1, hint: "24 ni 60 ga ko'paytiring." },
        { question: "Alisher Navoiyning 'Xamsa' asari nechta dostondan iborat?", options: ["3 ta", "4 ta", "5 ta", "6 ta"], correct: 2, hint: "Xamsa so'zi arabchada 'besh' degani." }
    ],
    ratings: [
        { name: "Alisher Valiyev", game: "blits", score: 120 },
        { name: "Madina Karimova", game: "kvest", score: 250 }
    ]
};

const prizes =[10, 20, 30, 50, 100, 150, 200, 300, 400, 500, 600, 700, 800, 900, 1000];

