/* ─── Auth Routes ─── */
const router = require('express').Router();
const pool   = require('../db/pool');
const { v4: uuid } = require('uuid');

// POST /api/auth/login   { name, team_name }
router.post('/login', async (req, res) => {
    try {
        const { name, team_name } = req.body;
        if (!name || !team_name) return res.status(400).json({ error: 'Name and team name required' });

        const sessionId = uuid();
        const [result] = await pool.query(
            'INSERT INTO participants (name, team_name, session_id) VALUES (?, ?, ?)',
            [name.trim(), team_name.trim(), sessionId]
        );

        req.session.participantId = result.insertId;
        req.session.sessionId     = sessionId;

        res.json({ id: result.insertId, name, team_name, session_id: sessionId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Login failed' });
    }
});

// POST /api/auth/start   — starts the 60-min timer
router.post('/start', async (req, res) => {
    try {
        const pid = req.session.participantId;
        if (!pid) return res.status(401).json({ error: 'Not logged in' });

        const [rows] = await pool.query('SELECT started_at FROM participants WHERE id = ?', [pid]);
        if (rows.length === 0) return res.status(404).json({ error: 'Participant not found' });
        if (rows[0].started_at) return res.json({ already_started: true, started_at: rows[0].started_at });

        const now = new Date();
        await pool.query('UPDATE participants SET started_at = ?, current_room = 1 WHERE id = ?', [now, pid]);
        res.json({ started_at: now });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Could not start timer' });
    }
});

// GET /api/auth/me
router.get('/me', async (req, res) => {
    try {
        const pid = req.session.participantId;
        if (!pid) return res.status(401).json({ error: 'Not logged in' });

        const [rows] = await pool.query(
            'SELECT id, name, team_name, started_at, current_room, total_penalty_seconds FROM participants WHERE id = ?',
            [pid]
        );
        if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
    req.session.destroy();
    res.json({ ok: true });
});

module.exports = router;
