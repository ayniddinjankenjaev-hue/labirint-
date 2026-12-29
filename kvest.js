let kIndex = 0, kSeconds = 0, kRevealed = [];

function startKvest() {
    kIndex = 0; kSeconds = 0;
    switchScreen("kvest-screen");
    activeTimer = setInterval(() => {
        kSeconds++;
        const m = String(Math.floor(kSeconds / 60)).padStart(2, "0");
        const s = String(kSeconds % 60).padStart(2, "0");
        document.getElementById("kvest-timer").innerText = `${m}:${s}`;
    }, 1000);
    loadKvestQ();
}

function loadKvestQ() {
    const q = appData.kvest[kIndex];
    document.getElementById("kvest-step").innerText = `Bosqich: ${kIndex + 1} / ${appData.kvest.length}`;
    document.getElementById("kvest-question").innerText = q.question;
    document.getElementById("kvest-feedback").innerText = "";

    const canvasBox = document.getElementById("kvest-canvas-box");
    const canvas = document.getElementById("kvest-canvas");
    const ctx = canvas.getContext("2d");

    if (q.image && q.image.trim() !== "") {
        canvasBox.style.display = "block";
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.onload = () => { canvas.width = img.width; canvas.height = img.height; ctx.drawImage(img, 0, 0); };
        img.src = q.image;
    } else {
        canvasBox.style.display = "none";
    }

    if (q.type === "text") {
        document.getElementById("kvest-text-area").style.display = "block";
        document.getElementById("kvest-options-area").style.display = "none";
        document.getElementById("kvest-input").value = "";
        kRevealed = Array(q.answer.length).fill(false);
        updateKvestMask();
    } else {
        document.getElementById("kvest-text-area").style.display = "none";
        const optBox = document.getElementById("kvest-options-area");
        optBox.style.display = "flex";
        optBox.innerHTML = "";
        q.options.forEach((opt, idx) => {
            const btn = document.createElement("button");
            btn.className = "opt-btn"; btn.innerText = opt;
            btn.onclick = () => {
                if (idx === q.correct) nextKvestStep();
                else showFeedback("kvest-feedback", "❌ Noto'g'ri, yana urinib ko'ring!", "var(--danger)");
            };
            optBox.appendChild(btn);
        });
    }
}

function updateKvestMask() {
    const ans = appData.kvest[kIndex].answer.toUpperCase();
    let mask = "";
    for (let i = 0; i < ans.length; i++) mask += (ans[i] === " ") ? "  " : (kRevealed[i] ? ans[i] : "_");
    document.getElementById("kvest-word-mask").innerText = mask;
}

function useKvestHint() {
    const ans = appData.kvest[kIndex].answer.toUpperCase();
    const hidden = [];
    for (let i = 0; i < ans.length; i++) if (ans[i] !== " " && !kRevealed[i]) hidden.push(i);
    if (hidden.length > 0) {
        kRevealed[hidden[Math.floor(Math.random() * hidden.length)]] = true;
        kSeconds += 15; updateKvestMask();
    }
}

function checkKvestText() {
    const val = document.getElementById("kvest-input").value.trim().toUpperCase();
    if (val === appData.kvest[kIndex].answer.toUpperCase()) nextKvestStep();
    else showFeedback("kvest-feedback", "❌ Noto'g'ri! Yana urinib ko'ring.", "var(--danger)");
}

function nextKvestStep() {
    showFeedback("kvest-feedback", "✅ To'g'ri javob!", "var(--success)");
    setTimeout(() => {
        kIndex++;
        if (kIndex < appData.kvest.length) loadKvestQ();
        else {
            clearInterval(activeTimer);
            finishGame("ASOSIY KVEST", Math.max(50, 300 - kSeconds), `Vaqt: ${document.getElementById("kvest-timer").innerText}`);
        }
    }, 600);
}
