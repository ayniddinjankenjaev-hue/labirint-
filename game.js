let bIndex = 0, bScore = 0, bTime = 30, bCombo = 0;

function startBlits() {
    bIndex = 0; bScore = 0; bTime = 30; bCombo = 0;
    document.getElementById("blits-score").innerText = "0";
    document.getElementById("blits-timer").innerText = "30";
    document.getElementById("blits-combo").innerText = "";
    switchScreen("blits-screen");

    activeTimer = setInterval(() => {
        bTime--;
        document.getElementById("blits-timer").innerText = bTime;
        if (bTime <= 0) {
            clearInterval(activeTimer);
            finishGame("TEZKOR BLITS (30s)", Math.max(0, bScore), "30 soniyalik marafon");
        }
    }, 1000);
    loadBlitsQ();
}

function loadBlitsQ() {
    const q = appData.blits[bIndex % appData.blits.length];
    document.getElementById("blits-question").innerText = q.question;
    const box = document.getElementById("blits-options");
    box.innerHTML = "";
    const letters = ["A) ", "B) ", "V) "];
    q.options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.className = "opt-btn";
        btn.innerText = letters[idx] + opt;
        btn.onclick = () => {
            if (idx === q.correct) {
                bCombo++;
                bScore += (bCombo >= 3) ? 20 : 10;
                document.getElementById("blits-combo").innerText = (bCombo >= 3) ? "🔥 X2 KOMBO!" : "";
            } else {
                bCombo = 0;
                bScore = Math.max(0, bScore - 5);
                document.getElementById("blits-combo").innerText = "";
            }
            document.getElementById("blits-score").innerText = bScore;
            bIndex++;
            loadBlitsQ();
        };
        box.appendChild(btn);
    });
}

let pIndex = 0, pScore = 0, pWheelVal = 0, pCanGuess = false, pOpened = [];

function startPole() {
    pIndex = 0; pScore = 0;
    document.getElementById("pole-score").innerText = "0";
    switchScreen("pole-screen");
    loadPoleWord();
}

function loadPoleWord() {
    const item = appData.pole[pIndex];
    const word = item.answer.toUpperCase();
    pOpened = Array(word.length).fill(false);
    pCanGuess = false;
    document.getElementById("pole-step").innerText = `So'z: ${pIndex + 1} / ${appData.pole.length}`;
    document.getElementById("pole-question").innerText = item.question;
    document.getElementById("wheel-display").innerText = "🎡 Barabanni aylantiring!";
    document.getElementById("spin-btn").disabled = false;
    document.getElementById("pole-feedback").innerText = "";
    renderPoleBoard();
    renderKeyboard();
}

function renderPoleBoard() {
    const word = appData.pole[pIndex].answer.toUpperCase();
    const board = document.getElementById("pole-board");
    board.innerHTML = "";
    for (let i = 0; i < word.length; i++) {
        const div = document.createElement("div");
        div.className = word[i] === " " ? "letter-cell space" : "letter-cell";
        div.innerText = (word[i] === " " || pOpened[i]) ? word[i] : "";
        board.appendChild(div);
    }
}

function renderKeyboard() {
    const alphabet = "ABDEFGHIJKLMNOPQRSTUVXYZ";
    const kb = document.getElementById("keyboard");
    kb.innerHTML = "";
    for (let char of alphabet) {
        const btn = document.createElement("button");
        btn.className = "key-btn";
        btn.innerText = char;
        btn.onclick = () => guessPoleLetter(char, btn);
        kb.appendChild(btn);
    }
}

function spinWheel() {
    const sectors = [100, 200, 300, 500, "X2", "BANKROT"];
    const res = sectors[Math.floor(Math.random() * sectors.length)];
    document.getElementById("spin-btn").disabled = true;
    if (res === "BANKROT") {
        pScore = 0;
        document.getElementById("pole-score").innerText = "0";
        document.getElementById("wheel-display").innerText = "💥 BANKROT! Yana aylantiring.";
        document.getElementById("spin-btn").disabled = false;
    } else {
        pWheelVal = res; pCanGuess = true;
        document.getElementById("wheel-display").innerText = `🎯 Tushdi: ${res} — Harf tanlang!`;
    }
}

function guessPoleLetter(char, btn) {
    if (!pCanGuess) { showFeedback("pole-feedback", "Avval barabanni aylantiring!", "var(--gold)"); return; }
    btn.disabled = true; pCanGuess = false; document.getElementById("spin-btn").disabled = false;
    const word = appData.pole[pIndex].answer.toUpperCase();
    let found = 0;
    for (let i = 0; i < word.length; i++) { if (word[i] === char) { pOpened[i] = true; found++; } }
    if (found > 0) {
        pScore = (pWheelVal === "X2") ? pScore * 2 : pScore + pWheelVal * found;
        document.getElementById("pole-score").innerText = pScore;
        renderPoleBoard();
        showFeedback("pole-feedback", `✅ "${char}" harfi topildi!`, "var(--success)");
        if (pOpened.every((v, i) => v || word[i] === " ")) {
            setTimeout(() => {
                pIndex++;
                if (pIndex < appData.pole.length) loadPoleWord();
                else finishGame("MO'JIZALAR MAYDONI", pScore, "Barcha so'zlar topildi");
            }, 800);
        }
    } else { showFeedback("pole-feedback", `❌ "${char}" harfi yo'q!`, "var(--danger)"); }
}
let mIndex = 0, mTime = 30;
const prizes =;

function startMillioner() {
    mIndex = 0;
    ["life-50", "life-hint", "life-hall"].forEach(id => document.getElementById(id).disabled = false);
    switchScreen("millioner-screen");
    loadMilQ();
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
    const box = document.getElementById("mil-options");
    box.innerHTML = "";
    q.options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.className = "opt-btn"; btn.id = `mil-opt-${idx}`; btn.innerText = opt;
        btn.onclick = () => checkMilAns(idx);
        box.appendChild(btn);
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
        mIndex++;
        if (mIndex < appData.millioner.length) loadMilQ();
        else finishGame("KIM MILLIYONER?", prizes[mIndex - 1], "Barcha savollar yechildi!");
    } else { finishGame("KIM MILLIYONER?", mIndex >= 5 ? 100 : 0, `${mIndex + 1}-savolda xato qilindi`); }
}

function useLife50() {
    document.getElementById("life-50").disabled = true;
    const q = appData.millioner[mIndex % appData.millioner.length];
    let removed = 0;
    for (let i = 0; i < 4; i++) { if (i !== q.correct && removed < 2) { document.getElementById(`mil-opt-${i}`).style.visibility = "hidden"; removed++; } }
}

function useLifeHint() {
    document.getElementById("life-hint").disabled = true;
    const q = appData.millioner[mIndex % appData.millioner.length];
    const hb = document.getElementById("mil-hint-box");
    hb.style.display = "block"; hb.innerText = "💡 Ishora: " + (q.hint || "Diqqat bilan o'ylab ko'ring!");
}

function useLifeHall() {
    document.getElementById("life-hall").disabled = true;
    const q = appData.millioner[mIndex % appData.millioner.length];
    const hb = document.getElementById("mil-hint-box");
    hb.style.display = "block"; hb.innerText = `📊 Zalning 78% qismi "${q.options[q.correct]}" variantini tanladi.`;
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
    switchScreen("result-screen");
    drawCertificate();
}

function drawCertificate() {
    const canvas = document.getElementById("cert-canvas");
    const ctx = canvas.getContext("2d");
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

    const today = new Date().toLocaleDateString("uz-UZ");
    const certId = "LBR-" + Math.floor(10000 + Math.random() * 90000);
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
    const link = document.createElement("a");
    link.download = `LABIRINT_Sertifikat_${user.id}.png`;
    link.href = document.getElementById("cert-canvas").toDataURL("image/png");
    link.click();
}

function sendResultToBot() {
    tg.sendData(JSON.stringify({ action: "turnir_result", name: fullName, game: lastResult.gameTitle, score: lastResult.score }));
    goHome();
}

function showFeedback(id, text, color) {
    const el = document.getElementById(id); el.innerText = text; el.style.color = color;
}

initApp();
