/* ─── Main Server ─── */
require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const session = require('express-session');
const path = require('path');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

/* ─── Middleware ─── */
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));

const sessionMiddleware = session({
    secret: process.env.SESSION_SECRET || 'fallback-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 3600000 * 3 }     // 3 hours
});
app.use(sessionMiddleware);

// Share session with Socket.io
io.engine.use(sessionMiddleware);

/* ─── Make io accessible to routes ─── */
app.set('io', io);

/* ─── Routes ─── */
const authRoutes    = require('./routes/auth');
const roomRoutes    = require('./routes/rooms');
const submitRoutes  = require('./routes/submit');
const leaderRoutes  = require('./routes/leaderboard');
const adminRoutes   = require('./routes/admin');

app.use('/api/auth',        authRoutes);
app.use('/api/rooms',       roomRoutes);
app.use('/api/submit',      submitRoutes);
app.use('/api/leaderboard', leaderRoutes);
app.use('/api/admin',       adminRoutes);

/* ─── SPA fallback ─── */
app.get('/',       (_req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'index.html')));
app.get('/room',   (_req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'room.html')));
app.get('/admin',  (_req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'admin.html')));
app.get('/board',  (_req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'leaderboard.html')));

/* ─── Socket.io ─── */
require('./socket')(io);

/* ─── Start ─── */
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚀  Server running on http://localhost:${PORT}`));
