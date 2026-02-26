/* ─── Leaderboard Routes ─── */
const router = require('express').Router();
const { buildLeaderboard } = require('../services/leaderboard');

// GET /api/leaderboard
router.get('/', async (_req, res) => {
    try {
        const board = await buildLeaderboard();
        res.json(board);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Could not build leaderboard' });
    }
});

module.exports = router;
