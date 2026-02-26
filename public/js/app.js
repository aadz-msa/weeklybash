/* ═══════════════════════════════════════════════
   ESCAPE ROOM CODING — Main Client App
   ═══════════════════════════════════════════════ */

const API = '';   // same origin

/* ─── State ─── */
let participant = null;
let currentRoom = null;
let timerInterval = null;
const CONTEST_DURATION = 60 * 60; // 60 min in seconds

/* ═══ SCREENS ═══ */
const $login    = document.getElementById('login-screen');
const $prestart = document.getElementById('prestart-screen');
const $game     = document.getElementById('game-screen');

function showScreen(el) {
    [$login, $prestart, $game].forEach(s => s.classList.add('hidden'));
    el.classList.remove('hidden');
}

/* ═══ LOGIN ═══ */
document.getElementById('btn-login').addEventListener('click', async () => {
    const name = document.getElementById('inp-name').value.trim();
    const team = document.getElementById('inp-team').value.trim();
    const errEl = document.getElementById('login-error');
    errEl.style.display = 'none';

    if (!name || !team) { errEl.textContent = 'Please fill in both fields.'; errEl.style.display = 'block'; return; }

    try {
        const res = await fetch(`${API}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, team_name: team })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        participant = data;
        showPrestart();
    } catch (e) {
        errEl.textContent = e.message;
        errEl.style.display = 'block';
    }
});

/* ═══ PRE-START ═══ */
function showPrestart() {
    document.getElementById('welcome-name').textContent = participant.name;
    document.getElementById('welcome-team').textContent = participant.team_name;
    showScreen($prestart);
}

document.getElementById('btn-start').addEventListener('click', async () => {
    try {
        const res = await fetch(`${API}/api/auth/start`, { method: 'POST' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        participant.started_at = data.started_at;
        enterGame();
    } catch (e) {
        alert(e.message);
    }
});

/* ═══ GAME ═══ */
function enterGame() {
    showScreen($game);
    document.getElementById('game-player-info').textContent = `${participant.name} · ${participant.team_name}`;
    startTimer();
    loadRoom();
}

/* ── Timer ── */
function startTimer() {
    const started = new Date(participant.started_at).getTime();
    function tick() {
        const elapsed = Math.floor((Date.now() - started) / 1000);
        const remaining = Math.max(0, CONTEST_DURATION - elapsed);
        const m = String(Math.floor(remaining / 60)).padStart(2, '0');
        const s = String(remaining % 60).padStart(2, '0');
        const timerEl = document.getElementById('game-timer');
        timerEl.textContent = `${m}:${s}`;
        timerEl.className = remaining < 300 ? 'timer danger' : 'timer';
        if (remaining <= 0) {
            clearInterval(timerInterval);
            timerEl.textContent = "TIME'S UP";
            document.getElementById('btn-submit').disabled = true;
        }
    }
    tick();
    timerInterval = setInterval(tick, 1000);
}

/* ── Load Room ── */
async function loadRoom() {
    try {
        const res = await fetch(`${API}/api/rooms/current`);
        const data = await res.json();

        if (data.completed) {
            document.getElementById('room-content').classList.add('hidden');
            document.getElementById('all-done-banner').classList.remove('hidden');
            renderDots(7);
            return;
        }

        currentRoom = data.room;
        document.getElementById('room-story').innerHTML = currentRoom.theme_story;
        document.getElementById('room-title').textContent = `Room ${currentRoom.room_number}: ${currentRoom.title}`;
        document.getElementById('room-difficulty').textContent = currentRoom.difficulty;
        document.getElementById('room-problem').textContent = currentRoom.problem_desc;
        document.getElementById('room-input-fmt').textContent = currentRoom.input_format || '';
        document.getElementById('room-output-fmt').textContent = currentRoom.output_format || '';
        document.getElementById('room-constraints').textContent = currentRoom.constraints_text || '';
        document.getElementById('room-sample-in').textContent = currentRoom.sample_input || '';
        document.getElementById('room-sample-out').textContent = currentRoom.sample_output || '';

        renderDots(currentRoom.room_number);
        document.getElementById('result-panel').classList.add('hidden');
        document.getElementById('code-editor').value = '';
        document.getElementById('btn-submit').disabled = false;
        document.getElementById('submit-status').textContent = '';
        document.getElementById('room-content').classList.remove('hidden');
        document.getElementById('all-done-banner').classList.add('hidden');
    } catch (e) {
        console.error(e);
    }
}

/* ── Room Dots ── */
function renderDots(currentNum) {
    const container = document.getElementById('room-dots');
    container.innerHTML = '';
    for (let i = 1; i <= 6; i++) {
        const dot = document.createElement('div');
        dot.className = 'room-dot';
        dot.textContent = i;
        if (i < currentNum) dot.classList.add('solved');
        else if (i === currentNum) dot.classList.add('current');
        else dot.classList.add('locked');
        container.appendChild(dot);
    }
}

/* ═══ SUBMIT ═══ */
document.getElementById('btn-submit').addEventListener('click', async () => {
    const code = document.getElementById('code-editor').value;
    const lang = document.getElementById('lang-select').value;
    const btn = document.getElementById('btn-submit');
    const statusEl = document.getElementById('submit-status');
    const resultEl = document.getElementById('result-panel');

    if (!code.trim()) { statusEl.textContent = '⚠ Write some code first!'; return; }

    btn.disabled = true;
    statusEl.textContent = '⏳ Running against hidden test cases...';
    resultEl.classList.add('hidden');

    try {
        const res = await fetch(`${API}/api/submit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ source_code: code, language_id: parseInt(lang) })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        if (data.correct) {
            resultEl.className = 'result-panel success';
            resultEl.innerHTML = `
                <strong>✅ ALL TESTS PASSED!</strong> (${data.passed}/${data.total})<br>
                ${data.all_done ? '🏆 You escaped all rooms!' : `Room ${data.room_unlocked} unlocked!`}
            `;
            resultEl.classList.remove('hidden');
            statusEl.textContent = '';

            if (data.all_done) {
                showUnlockAnimation('🏆', 'ALL ROOMS ESCAPED!', 'Check the leaderboard for your final rank.');
                setTimeout(() => loadRoom(), 3000);
            } else {
                showUnlockAnimation('🔓', `ROOM ${data.room_unlocked} UNLOCKED!`, 'Loading next challenge...');
                setTimeout(() => { hideUnlockAnimation(); loadRoom(); }, 3000);
            }
        } else {
            resultEl.className = 'result-panel error';
            resultEl.innerHTML = `
                <strong>❌ WRONG ANSWER</strong> — Passed ${data.passed}/${data.total} tests<br>
                <span class="text-sm">+${data.penalty_added}s penalty added</span>
                ${data.error ? `<br><pre style="margin-top:.5rem;font-size:.8rem;color:var(--danger);">${escapeHtml(data.error)}</pre>` : ''}
            `;
            resultEl.classList.remove('hidden');
            statusEl.textContent = '';
            btn.disabled = false;
        }
    } catch (e) {
        statusEl.textContent = '❌ ' + e.message;
        btn.disabled = false;
    }
});

/* ═══ UNLOCK ANIMATION ═══ */
function showUnlockAnimation(icon, text, sub) {
    document.getElementById('unlock-overlay').querySelector('.unlock-icon').textContent = icon;
    document.getElementById('unlock-text').textContent = text;
    document.getElementById('unlock-sub').textContent = sub;
    document.getElementById('unlock-overlay').classList.add('active');
}
function hideUnlockAnimation() {
    document.getElementById('unlock-overlay').classList.remove('active');
}

/* ═══ Socket.io — listen for contest end ═══ */
const socket = io();
socket.on('contest-ended', () => {
    clearInterval(timerInterval);
    document.getElementById('game-timer').textContent = 'CONTEST ENDED';
    document.getElementById('game-timer').className = 'timer danger';
    document.getElementById('btn-submit').disabled = true;
});

/* ═══ On Load — check existing session ═══ */
(async () => {
    try {
        const res = await fetch(`${API}/api/auth/me`);
        if (res.ok) {
            participant = await res.json();
            if (participant.started_at) {
                enterGame();
            } else {
                showPrestart();
            }
        }
    } catch (_) {}
})();

/* ═══ Helpers ═══ */
function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
}
