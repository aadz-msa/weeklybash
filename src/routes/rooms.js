/* ─── Room Routes ─── */
const router = require('express').Router();
const pool   = require('../db/pool');

// GET /api/rooms/current  — the room the participant is on
router.get('/current', async (req, res) => {
    try {
        const pid = req.session.participantId;
        if (!pid) return res.status(401).json({ error: 'Not logged in' });

        const [pRows] = await pool.query('SELECT current_room, started_at FROM participants WHERE id = ?', [pid]);
        if (!pRows.length) return res.status(404).json({ error: 'Participant not found' });
        if (!pRows[0].started_at) return res.status(400).json({ error: 'Timer not started' });

        const roomNum = pRows[0].current_room;
        if (roomNum > 6) return res.json({ completed: true, message: 'All rooms escaped!' });

        const [rooms] = await pool.query(
            `SELECT id, room_number, title, theme_story, problem_desc,
                    input_format, output_format, constraints_text,
                    sample_input, sample_output, difficulty, points
             FROM rooms WHERE room_number = ?`, [roomNum]);

        if (!rooms.length) return res.status(404).json({ error: 'Room not found' });
        res.json({ room: rooms[0], started_at: pRows[0].started_at });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/rooms/progress  — rooms unlocked so far
router.get('/progress', async (req, res) => {
    try {
        const pid = req.session.participantId;
        if (!pid) return res.status(401).json({ error: 'Not logged in' });

        const [pRows] = await pool.query('SELECT current_room FROM participants WHERE id = ?', [pid]);
        const unlocked = pRows[0]?.current_room || 0;

        const [rooms] = await pool.query('SELECT room_number, title, difficulty FROM rooms ORDER BY room_number');
        const progress = rooms.map(r => ({
            ...r,
            status: r.room_number < unlocked ? 'solved' :
                    r.room_number === unlocked ? 'current' : 'locked'
        }));
        res.json(progress);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
