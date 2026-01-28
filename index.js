// Live Clock
setInterval(() => {
    const now = new Date();
    document.getElementById('clock').innerText = now.toLocaleTimeString('en-US', { hour12: false });
}, 1000);

// Anti-Cheat
document.querySelectorAll('textarea').forEach(t => t.addEventListener('paste', e => {
    e.preventDefault(); alert("⚠️ SYSTEM ALERT: Manual entry required for neural encoding.");
}));

function validate() {
    const code = document.getElementById("code").value;
    const explain = document.getElementById("explain").value;
    const lower = code.toLowerCase();

    let score = 0;
    let msgs = [];
    let fatal = false;

    // Reset UI
    document.querySelectorAll('.checklist li').forEach(li => li.className = '');

    // --- SCORING LOGIC ---

    // 1. Imports (15 pts)
    if (/import\s+datetime|from\s+datetime/.test(lower)) { pass("c1"); score += 10; } else fail("c1");
    if (/import\s+time|import\s+schedule/.test(lower)) { pass("c2"); score += 5; } else fail("c2");

    // 2. Data Structure (10 pts)
    if (/\[.*\]|\{.*\}/s.test(code)) { pass("c3"); score += 10; } else warn("c3");

    // 3. Loop (15 pts)
    if (/while\s+true\s*:|schedule\.run_pending/.test(lower)) { pass("c4"); score += 15; }
    else { fail("c4"); msgs.push("Missing infinite loop."); fatal = true; }

    // 4. CRITICAL SLEEP (25 pts) - Heavy penalty
    if (/time\.sleep\(/.test(lower)) { pass("c5"); score += 25; }
    else { fail("c5"); msgs.push("🔥 CPU OVERHEAT: Missing time.sleep()."); fatal = true; }

    // 5. Logic Details (20 pts)
    if (/datetime\.(datetime\.)?now|datetime\.today/.test(code)) { pass("c6"); score += 10; } else warn("c6");
    if (/f["'].*\{.*\}['"]/.test(code)) { pass("c7"); score += 10; } else warn("c7");

    // 6. Robustness (10 pts)
    if (/try\s*:/.test(lower)) { pass("c8"); score += 10; } else warn("c8");

    // 7. Explanation (5 pts)
    if (explain.length > 40) score += 5;

    // --- RESULTS ---
    score = Math.min(100, score);
    if (fatal) score = Math.min(40, score); // Cap score on fatal error

    updateHUD(score, fatal, msgs);
}

function updateHUD(score, fatal, msgs) {
    // Update Ring
    const ring = document.getElementById("score-ring");
    const val = document.getElementById("score-val");
    const consoleEl = document.getElementById("console");
    const emailBtn = document.getElementById("email-btn");

    // Animate Score
    let cur = parseInt(val.innerText);
    const timer = setInterval(() => {
        if (cur < score) cur++; else if (cur > score) cur--; else clearInterval(timer);
        val.innerText = cur;
    }, 10);

    // Visual States
    let color = fatal ? "#ff0055" : (score >= 85 ? "#00ff9d" : "#ffbd00");
    ring.style.background = `conic-gradient(${color} 0% ${score}%, var(--bg-dark) ${score}% 100%)`;

    consoleEl.style.display = "block";

    // --- 85% PASS CHECK ---
    if (score >= 85 && !fatal) {
        // SUCCESS STATE
        ring.classList.add("pulse-success");
        consoleEl.className = "console-pass";
        consoleEl.innerHTML = `<strong>✅ SYSTEM STABLE</strong><br>Access Granted.`;

        // Unlock Email
        emailBtn.className = "email-btn unlocked";
        emailBtn.innerHTML = `<i class="fas fa-paper-plane"></i> SUBMIT TO INSTRUCTOR`;

        // Prepare Mailto
        const subject = encodeURIComponent(`Python Quest Lvl 2 - Score: ${score}/100`);
        const body = encodeURIComponent(`Code:\n${document.getElementById('code').value}\n\nLogic:\n${document.getElementById('explain').value}`);
        emailBtn.href = `mailto:alexiszeeks@gmail.com?subject=${subject}&body=${body}`;

        triggerConfetti();

    } else {
        // FAIL/WARN STATE
        ring.classList.remove("pulse-success");
        consoleEl.className = fatal ? "console-fail" : "";
        consoleEl.innerHTML = fatal
            ? `<strong>🚫 CRITICAL FAILURE</strong><br>${msgs.join("<br>")}`
            : `<strong>⚠️ OPTIMIZATION NEEDED</strong><br>Current Stability: ${score}%<br>Required: 85%`;

        // Lock Email
        emailBtn.className = "email-btn";
        emailBtn.innerHTML = `<i class="fas fa-lock"></i> SYSTEM LOCKED (REQUIRES 85%)`;
        emailBtn.href = "#";
    }
}

function triggerConfetti() {
    for (let i = 0; i < 50; i++) {
        const p = document.createElement("div");
        p.className = "particle";
        p.style.left = Math.random() * 100 + "vw";
        p.style.top = "-10px";
        p.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
        p.style.animationDuration = (Math.random() * 1 + 1) + "s";
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 2000);
    }
}

function simulate() {
    const consoleEl = document.getElementById("console");
    consoleEl.style.display = "block";
    consoleEl.className = "console-pass";
    consoleEl.innerHTML = `<span style="color:#aaa">> python main.py</span><br>Good Morning! ☀️<br>Tasks loaded: 3<br>[WAITING] Next check in 60s...`;
}

function pass(id) { document.getElementById(id).classList.add("checked"); }
function warn(id) { document.getElementById(id).classList.add("warning"); }
function fail(id) { document.getElementById(id).classList.add("error"); }