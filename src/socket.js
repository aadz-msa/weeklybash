/* Socket.io handler — real-time leaderboard push */
const pool = require('./db/pool');
const { buildLeaderboard } = require('./services/leaderboard');

module.exports = function (io) {
    io.on('connection', (socket) => {
        console.log(`⚡ client connected  ${socket.id}`);

        socket.on('request-leaderboard', async () => {
            const board = await buildLeaderboard();
            socket.emit('leaderboard-update', board);
        });

        socket.on('disconnect', () => {
            console.log(`⚡ client disconnected  ${socket.id}`);
        });
    });

    /* Broadcast leaderboard every 5 seconds while contest runs */
    setInterval(async () => {
        try {
            const board = await buildLeaderboard();
            io.emit('leaderboard-update', board);
        } catch (_) { /* db may not be ready yet */ }
    }, 5000);
};
