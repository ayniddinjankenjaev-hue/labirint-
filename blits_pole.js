let bIndex = 0, bScore = 0, bTime = 30, bCombo = 0;

function startBlits() {
    bIndex = 0; bScore = 0; bTime = 30; bCombo = 0;
    document.getElementById("blits-score").innerText = "0";
    document.getElementById("blits-timer").innerText = "30";
    document.getElementById("blits-combo").innerText = "";
    switchScreen("blits-screen");
    activeTimer = setInterval(() => {
        bTime--; document.getElementById("blits-timer").innerText = bTime;
        if (bTime <= 0) { clearInterval(activeTimer); finishGame("TEZKOR BLITS (30s)", Math.max(0, bScore), "30 soniyalik marafon"); }
    }, 1000);
    loadBlitsQ();
}

function loadBlitsQ() {
    const q = appData.blits[bIndex % appData.blits.length];
    document.getElementById("blits-question").innerText = q.question;
    const box = document.getElementById("blits-options"); box.innerHTML = "";
    const letters = ["A) ", "B) ", "V) "];
    q.options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.className = "opt-btn"; btn.innerText = letters[idx] + opt;
        btn.onclick = () => {
            if (idx === q.correct) { bCombo++; bScore += (bCombo >= 3) ? 20 : 10; document.getElementById("blits-combo").innerText = (bCombo >= 3) ? "🔥 X2 KOMBO!" : ""; }
            else { bCombo = 0; bScore = Math.max(0, bScore - 5); document.getElementById("blits-combo").innerText = ""; }
            document.getElementById("blits-score").innerText = bScore; bIndex++; loadBlitsQ();
        };
        box.appendChild(btn);
    });
}

let pIndex = 0, pScore = 0, pWheelVal = 0, pCanGuess = false, pOpened = [];

function startPole() { pIndex = 0; pScore = 0; document.getElementById("pole-score").innerText = "0"; switchScreen("pole-screen"); loadPoleWord(); }

function loadPoleWord() {
    const item = appData.pole[pIndex]; const word = item.answer.toUpperCase();
    pOpened = Array(word.length).fill(false); pCanGuess = false;
    document.getElementById("pole-step").innerText = `So'z: ${pIndex + 1} / ${appData.pole.length}`;
    document.getElementById("pole-question").innerText = item.question;
    document.getElementById("wheel-display").innerText = "🎡 Barabanni aylantiring!";
    document.getElementById("spin-btn").disabled = false; document.getElementById("pole-feedback").innerText = "";
    renderPoleBoard(); renderKeyboard();
}

function renderPoleBoard() {
    const word = appData.pole[pIndex].answer.toUpperCase();
    const board = document.getElementById("pole-board"); board.innerHTML = "";
    for (let i = 0; i < word.length; i++) {
        const div = document.createElement("div");
        div.className = word[i] === " " ? "letter-cell space" : "letter-cell";
        div.innerText = (word[i] === " " || pOpened[i]) ? word[i] : "";
        board.appendChild(div);
    }
}

function renderKeyboard() {
    const kb = document.getElementById("keyboard"); kb.innerHTML = "";
    for (let char of "ABDEFGHIJKLMNOPQRSTUVXYZ") {
        const btn = document.createElement("button"); btn.className = "key-btn"; btn.innerText = char;
        btn.onclick = () => guessPoleLetter(char, btn); kb.appendChild(btn);
    }
}

function spinWheel() {
    const sectors = [100, 200, 300, 500, "X2", "BANKROT"];
    const res = sectors[Math.floor(Math.random() * sectors.length)];
    document.getElementById("spin-btn").disabled = true;
    if (res === "BANKROT") { pScore = 0; document.getElementById("pole-score").innerText = "0"; document.getElementById("wheel-display").innerText = "💥 BANKROT!"; document.getElementById("spin-btn").disabled = false; }
    else { pWheelVal = res; pCanGuess = true; document.getElementById("wheel-display").innerText = `🎯 Tushdi: ${res} — Harf tanlang!`; }
}

function guessPoleLetter(char, btn) {
    if (!pCanGuess) { showFeedback("pole-feedback", "Avval barabanni aylantiring!", "var(--gold)"); return; }
    btn.disabled = true; pCanGuess = false; document.getElementById("spin-btn").disabled = false;
    const word = appData.pole[pIndex].answer.toUpperCase(); let found = 0;
    for (let i = 0; i < word.length; i++) if (word[i] === char) { pOpened[i] = true; found++; }
    if (found > 0) {
        pScore = (pWheelVal === "X2") ? pScore * 2 : pScore + pWheelVal * found;
        document.getElementById("pole-score").innerText = pScore; renderPoleBoard();
        showFeedback("pole-feedback", `✅ "${char}" topildi!`, "var(--success)");
        if (pOpened.every((v, i) => v || word[i] === " ")) {
            setTimeout(() => { pIndex++; if (pIndex < appData.pole.length) loadPoleWord(); else finishGame("MO'JIZALAR MAYDONI", pScore, "Barcha so'zlar topildi"); }, 800);
        }
    } else showFeedback("pole-feedback", `❌ "${char}" yo'q!`, "var(--danger)");
}
