const tg = window.Telegram?.WebApp || { expand: ()=>{}, showAlert: (m)=>alert(m), sendData: ()=>{}, initDataUnsafe: {} };
if (tg.expand) tg.expand();


const user = tg.initDataUnsafe?.user || { id: 1001, first_name: "Ishtirokchi", last_name: "" };
const fullName = `${user.first_name} ${user.last_name || ""}`.trim();
document.getElementById("user-greeting").innerText = `Xush kelibsiz, ${fullName}!`;

let lastResult = { gameTitle: "", score: 0, extra: "", rankText: "FAOL ISHTIROKCHI" };
let activeTimer;

async function initApp() {
    if (SHEET_URL) {
        try {
            const res = await fetch(SHEET_URL);
            const json = await res.json();
            if (json.settings) appData = json;
        } catch (e) { console.log("Lokal baza"); }
    }
    applyAdminSettings();
    document.getElementById("loader").style.display = "none";
    document.getElementById("lobby-screen").classList.add("active");
}

function applyAdminSettings() {
    document.getElementById("tournament-badge").innerText = appData.settings.tournamentName;
    ["kvest", "blits", "pole", "millioner"].forEach(g => {
        const isOn = appData.settings[g] === "ON";
        const card = document.getElementById(`card-${g}`);
        const tag = document.getElementById(`status-${g}`);
        if (isOn) { card.classList.remove("locked"); tag.className = "status-tag status-on"; tag.innerText = "OCHIQ"; }
        else { card.classList.add("locked"); tag.className = "status-tag status-off"; tag.innerText = "YOPIQ"; }
    });
}

function switchScreen(id) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    document.getElementById("home-btn").style.display = (id === "lobby-screen") ? "none" : "inline-block";
}

function goHome() { clearInterval(activeTimer); switchScreen("lobby-screen"); }
function openRules() { clearInterval(activeTimer); switchScreen("rules-screen"); }

function tryStartGame(game) {
    if (appData.settings[game] !== "ON") { tg.showAlert("🔒 Ushbu o'yin hozircha yopilgan. Turnir vaqtida ochiladi!"); return; }
    if (game === "kvest") startKvest();
    if (game === "blits") startBlits();
    if (game === "pole") startPole();
    if (game === "millioner") startMillioner();
}

let mIndex = 0, mTime = 30;

function startMillioner() {
    mIndex = 0; ["life-50", "life-hint", "life-hall"].forEach(id => document.getElementById(id).disabled = false);
    switchScreen("millioner-screen"); loadMilQ();
}

function loadMilQ() {
    clearInterval(activeTimer); mTime = 30;
    document.getElementById("mil-timer").innerText = mTime;
    document.getElementById("mil-hint-box").style.display = "none";
    document.getElementById("mil-feedback").innerText = "";
    const q = appData.millioner[mIndex % appData.millioner.length];
    document.getElementById("mil-level").innerText = `Savol: ${mIndex + 1} / ${appData.millioner.length}`;
    document.getElementById("mil-prize").innerText = mIndex > 0 ? prizes[mIndex - 1] : 0;
    document.getElementById("mil-question").innerText = q.question;
    const box = document.getElementById("mil-options"); box.innerHTML = "";
    q.options.forEach((opt, idx) => {
        const btn = document.createElement("button"); btn.className = "opt-btn"; btn.id = `mil-opt-${idx}`; btn.innerText = opt;
        btn.onclick = () => checkMilAns(idx); box.appendChild(btn);
    });
    activeTimer = setInterval(() => {
        mTime--; document.getElementById("mil-timer").innerText = mTime;
        if (mTime <= 0) { clearInterval(activeTimer); finishGame("KIM MILLIYONER?", mIndex > 0 ? prizes[mIndex - 1] : 0, "Vaqt tugadi"); }
    }, 1000);
}

function checkMilAns(idx) {
    clearInterval(activeTimer);
    const q = appData.millioner[mIndex % appData.millioner.length];
    if (idx === q.correct) {
        mIndex++; if (mIndex < appData.millioner.length) loadMilQ();
        else finishGame("KIM MILLIYONER?", prizes[mIndex - 1], "Barcha savollar yechildi!");
    } else finishGame("KIM MILLIYONER?", mIndex >= 5 ? 100 : 0, `${mIndex + 1}-savolda xato qilindi`);
}

function useLife50() {
    document.getElementById("life-50").disabled = true;
    const q = appData.millioner[mIndex % appData.millioner.length]; let rem = 0;
    for (let i = 0; i < 4; i++) if (i !== q.correct && rem < 2) { document.getElementById(`mil-opt-${i}`).style.visibility = "hidden"; rem++; }
}

function useLifeHint() {
    document.getElementById("life-hint").disabled = true;
    const q = appData.millioner[mIndex % appData.millioner.length];
    const hb = document.getElementById("mil-hint-box"); hb.style.display = "block"; hb.innerText = "💡 Ishora: " + (q.hint || "Diqqat bilan o'ylab ko'ring!");
}

function useLifeHall() {
    document.getElementById("life-hall").disabled = true;
    const q = appData.millioner[mIndex % appData.millioner.length];
    const hb = document.getElementById("mil-hint-box"); hb.style.display = "block"; hb.innerText = `📊 Zalning 78% qismi "${q.options[q.correct]}" variantini tanladi.`;
}

function openRating() { clearInterval(activeTimer); switchScreen("rating-screen"); filterRating("kvest", document.querySelector(".tab-btn")); }

function filterRating(game, btnEl) {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    const list = document.getElementById("rating-list");
    const filtered = appData.ratings.filter(r => r.game === game).sort((a, b) => b.score - a.score);
    list.innerHTML = filtered.length ? "" : "<p style='text-align:center;color:#777;'>Hozircha natijalar yo'q</p>";
    filtered.forEach((r, i) => { list.innerHTML += `<div class="rating-item"><span><b>${i + 1}.</b> ${r.name}</span><b style="color:var(--gold)">${r.score} 💎</b></div>`; });
}

function finishGame(gameTitle, score, extra) {
    let rankText = score >= 150 ? "MUTLAQ G'OLIB" : (score >= 80 ? "FAXRIY BILAG'ON" : "FAOL ISHTIROKCHI");
    lastResult = { gameTitle, score, extra, rankText };
    document.getElementById("res-summary").innerText = `${gameTitle} — Natija: ${score} 💎 (${extra})`;
    switchScreen("result-screen"); drawCertificate();
}

function drawCertificate() {
    const canvas = document.getElementById("cert-canvas"); const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0a0a0a"; ctx.fillRect(0, 0, 900, 640);
    ctx.strokeStyle = "#d4af37"; ctx.lineWidth = 6; ctx.strokeRect(25, 25, 850, 590);
    ctx.lineWidth = 2; ctx.strokeRect(38, 38, 824, 564);

    ctx.textAlign = "center"; ctx.fillStyle = "#d4af37"; ctx.font = "bold 23px Georgia, serif";
    ctx.fillText("Labirint: mantiqni ishlat - jumboqni yech", 450, 90);
    ctx.fillStyle = "#aaaaaa"; ctx.font = "600 15px Arial, sans-serif";
    ctx.fillText(appData.settings.tournamentName, 450, 120);

    ctx.fillStyle = "#ffffff"; ctx.font = "bold 46px Georgia, serif"; ctx.fillText("SERTIFIKAT", 450, 195);
    ctx.fillStyle = "#d4af37"; ctx.font = "bold 20px Arial, sans-serif"; ctx.fillText(`— ${lastResult.rankText} —`, 450, 232);
    ctx.fillStyle = "#ffffff"; ctx.font = "italic bold 38px Georgia, serif"; ctx.fillText(fullName, 450, 310);

    ctx.beginPath(); ctx.moveTo(220, 325); ctx.lineTo(680, 325); ctx.strokeStyle = "#d4af37"; ctx.lineWidth = 1.5; ctx.stroke();

    ctx.fillStyle = "#dddddd"; ctx.font = "19px Arial, sans-serif";
    ctx.fillText(`"${lastResult.gameTitle}" yo'nalishida muvaffaqiyatli qatnashib,`, 450, 375);
    ctx.fillStyle = "#d4af37"; ctx.font = "bold 22px Arial, sans-serif";
    ctx.fillText(`${lastResult.score} BALL (${lastResult.extra}) natija qayd etdi.`, 450, 410);

    const today = new Date().toLocaleDateString("uz-UZ"); const certId = "LBR-" + Math.floor(10000 + Math.random() * 90000);
    ctx.textAlign = "left"; ctx.fillStyle = "#999999"; ctx.font = "15px Arial, sans-serif";
    ctx.fillText(`Sana: ${today}`, 70, 535); ctx.fillText(`Sertifikat ID: ${certId}`, 70, 560);

    ctx.beginPath(); ctx.arc(440, 535, 40, 0, Math.PI * 2); ctx.strokeStyle = "#d4af37"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.textAlign = "center"; ctx.fillStyle = "#d4af37"; ctx.font = "bold 11px Arial";
    ctx.fillText("LABIRINT", 440, 531); ctx.fillText("JAMOASI", 440, 546);

    ctx.textAlign = "right"; ctx.fillStyle = "#d4af37"; ctx.font = "italic bold 24px Georgia, serif"; ctx.fillText("@KeAyPa", 830, 512);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 15px Arial, sans-serif"; ctx.fillText("Mas'ul: Kenjayev Ayniddin", 830, 540);
    ctx.fillStyle = "#cccccc"; ctx.font = "14px Arial, sans-serif"; ctx.fillText("Tashkilot: Labirint jamoasi", 830, 565);
}

function downloadCert() {
    const link = document.createElement("a"); link.download = `LABIRINT_Sertifikat_${user.id}.png`;
    link.href = document.getElementById("cert-canvas").toDataURL("image/png"); link.click();
}

function sendResultToBot() {
    tg.sendData(JSON.stringify({ action: "turnir_result", name: fullName, game: lastResult.gameTitle, score: lastResult.score }));
    goHome();
}

function showFeedback(id, text, color) { const el = document.getElementById(id); el.innerText = text; el.style.color = color; }

window.addEventListener("load", initApp);

