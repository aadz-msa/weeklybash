/* ─── Submission Routes ─── */
const router = require('express').Router();
const pool   = require('../db/pool');
const { runTestCases } = require('../services/judge');
const { PENALTY }       = require('../services/leaderboard');

const CONTEST_DURATION = parseInt(process.env.CONTEST_DURATION_MINUTES || '60', 10) * 60; // seconds

// POST /api/submit   { source_code, language_id }
router.post('/', async (req, res) => {
    try {
        const pid = req.session.participantId;
        if (!pid) return res.status(401).json({ error: 'Not logged in' });

        const { source_code, language_id } = req.body;
        if (!source_code || !language_id) return res.status(400).json({ error: 'Code and language required' });

        /* ── Check contest not ended ── */
        const [contestRows] = await pool.query('SELECT status FROM contest WHERE id = 1');
        if (contestRows[0]?.status === 'ended') return res.status(403).json({ error: 'Contest has ended' });

        /* ── Check participant timer ── */
        const [pRows] = await pool.query('SELECT started_at, current_room FROM participants WHERE id = ?', [pid]);
        if (!pRows.length || !pRows[0].started_at) return res.status(400).json({ error: 'Timer not started' });

        const elapsed = (Date.now() - new Date(pRows[0].started_at).getTime()) / 1000;
        if (elapsed > CONTEST_DURATION) return res.status(403).json({ error: 'Time is up!' });

        const roomNum = pRows[0].current_room;
        if (roomNum > 6) return res.status(400).json({ error: 'Already completed all rooms' });

        /* ── Get room & test cases ── */
        const [roomRows] = await pool.query('SELECT id FROM rooms WHERE room_number = ?', [roomNum]);
        if (!roomRows.length) return res.status(404).json({ error: 'Room not found' });
        const roomId = roomRows[0].id;

        const [testCases] = await pool.query('SELECT input_data, expected FROM test_cases WHERE room_id = ?', [roomId]);
        if (!testCases.length) return res.status(500).json({ error: 'No test cases configured' });

        /* ── Run code against hidden tests ── */
        const { passed, total, results } = await runTestCases(source_code, language_id, testCases);
        const isCorrect = passed === total;

        /* ── Save submission ── */
        const errorMsg = results.find(r => !r.ok)?.error || null;
        await pool.query(
            `INSERT INTO submissions (participant_id, room_id, language_id, source_code, is_correct, total_tests, passed_tests, error_message)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [pid, roomId, language_id, source_code, isCorrect ? 1 : 0, total, passed, errorMsg]
        );

        if (isCorrect) {
            /* Advance room */
            const newRoom = roomNum + 1;
            const finished = newRoom > 6 ? new Date() : null;
            await pool.query(
                'UPDATE participants SET current_room = ?, finished_at = ? WHERE id = ?',
                [newRoom, finished, pid]
            );

            /* Broadcast leaderboard update */
            const io = req.app.get('io');
            if (io) {
                const { buildLeaderboard } = require('../services/leaderboard');
                io.emit('leaderboard-update', await buildLeaderboard());
            }

            return res.json({ correct: true, passed, total, room_unlocked: newRoom <= 6 ? newRoom : null, all_done: newRoom > 6 });
        } else {
            /* Apply penalty */
            await pool.query(
                'UPDATE participants SET total_penalty_seconds = total_penalty_seconds + ? WHERE id = ?',
                [PENALTY, pid]
            );

            return res.json({
                correct: false,
                passed,
                total,
                error: errorMsg,
                penalty_added: PENALTY
            });
        }
    } catch (err) {
        console.error('Submit error:', err);
        res.status(500).json({ error: 'Submission failed — ' + err.message });
    }
});

module.exports = router;
