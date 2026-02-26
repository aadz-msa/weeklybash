/* ─── Admin Routes ─── */
const router = require('express').Router();
const pool   = require('../db/pool');
const { buildLeaderboard } = require('../services/leaderboard');

/* Simple admin auth middleware */
function adminAuth(req, res, next) {
    const { username, password } = req.headers;
    if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        return next();
    }
    // Also allow session-based admin
    if (req.session.isAdmin) return next();
    return res.status(403).json({ error: 'Admin access required' });
}

// POST /api/admin/login
router.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        req.session.isAdmin = true;
        return res.json({ ok: true });
    }
    res.status(403).json({ error: 'Invalid credentials' });
});

// GET /api/admin/leaderboard
router.get('/leaderboard', adminAuth, async (_req, res) => {
    try {
        const board = await buildLeaderboard();
        res.json(board);
    } catch (err) {
        res.status(500).json({ error: 'Error' });
    }
});

// GET /api/admin/participants  (detailed)
router.get('/participants', adminAuth, async (_req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT p.*,
                (SELECT COUNT(*) FROM submissions s WHERE s.participant_id = p.id AND s.is_correct = 0) AS wrong_attempts,
                (SELECT COUNT(*) FROM submissions s WHERE s.participant_id = p.id AND s.is_correct = 1) AS correct_attempts
            FROM participants p ORDER BY p.current_room DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Error' });
    }
});

// POST /api/admin/contest/start
router.post('/contest/start', adminAuth, async (req, res) => {
    try {
        await pool.query("UPDATE contest SET status = 'running', started_at = NOW() WHERE id = 1");
        res.json({ ok: true, status: 'running' });
    } catch (err) {
        res.status(500).json({ error: 'Error' });
    }
});

// POST /api/admin/contest/end
router.post('/contest/end', adminAuth, async (req, res) => {
    try {
        await pool.query("UPDATE contest SET status = 'ended', ended_at = NOW() WHERE id = 1");
        const io = req.app.get('io');
        if (io) io.emit('contest-ended');
        res.json({ ok: true, status: 'ended' });
    } catch (err) {
        res.status(500).json({ error: 'Error' });
    }
});

// GET /api/admin/contest/status
router.get('/contest/status', adminAuth, async (_req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM contest WHERE id = 1');
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Error' });
    }
});

module.exports = router;
