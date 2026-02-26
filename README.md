# ⚡ Escape Room Coding Competition Platform

A web-based competitive programming platform where participants race through 6 themed "escape rooms", each containing a coding challenge that must be solved to unlock the next room.

---

## 🏗 Architecture

```
weeklybash/
├── package.json
├── .env                        # Configuration (DB, Judge0, admin)
├── public/                     # Static frontend
│   ├── css/style.css           # Dark game-themed styles
│   ├── js/app.js               # Participant client logic
│   ├── index.html              # Login → Game (participant)
│   ├── leaderboard.html        # Public real-time leaderboard
│   └── admin.html              # Admin dashboard
└── src/
    ├── server.js               # Express + Socket.io entry
    ├── socket.js               # Real-time leaderboard broadcasting
    ├── db/
    │   ├── schema.sql          # MySQL schema
    │   ├── setup.js            # Create database & tables
    │   ├── seed.js             # Seed 6 rooms + test cases
    │   └── pool.js             # Shared connection pool
    ├── routes/
    │   ├── auth.js             # POST /login, /start, GET /me
    │   ├── rooms.js            # GET /current, /progress
    │   ├── submit.js           # POST / (run code via Judge0)
    │   ├── leaderboard.js      # GET /
    │   └── admin.js            # Admin endpoints
    └── services/
        ├── judge.js            # Judge0 API integration
        └── leaderboard.js      # Scoring & ranking algorithm
```

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure `.env`
Edit `.env` with your MySQL credentials and [Judge0 API key](https://rapidapi.com/judge0-official/api/judge0-ce).

### 3. Set up database
```bash
npm run db:setup
npm run db:seed
```

### 4. Start server
```bash
npm run dev        # with auto-reload
# or
npm start          # production
```

### 5. Open in browser
| URL | Purpose |
|-----|---------|
| `http://localhost:3000` | Participant login & game |
| `http://localhost:3000/board` | Public leaderboard |
| `http://localhost:3000/admin` | Admin dashboard |

---

## 🧮 Scoring Algorithm

```
Rank by:
  1. rooms_escaped       DESC    (more rooms = better)
  2. total_time          ASC     (less time = better)

total_time = (last_correct_submission_time − started_at) + penalty
penalty    = wrong_attempts × 120 seconds
```

- Each wrong submission adds a **2-minute penalty** (configurable)
- Timer is 60 minutes per participant from when they click "Start"
- Contest can be globally ended by admin

---

## 📡 API Routes

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/login` | Join with name + team |
| POST | `/api/auth/start` | Start 60-min timer |
| GET | `/api/auth/me` | Current session info |

### Rooms
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/rooms/current` | Get current room problem |
| GET | `/api/rooms/progress` | Room unlock status |

### Submissions
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/submit` | Submit code for judging |

### Leaderboard
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/leaderboard` | Full leaderboard |

### Admin
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/admin/login` | Admin authentication |
| GET | `/api/admin/participants` | Detailed participant list |
| POST | `/api/admin/contest/start` | Start contest globally |
| POST | `/api/admin/contest/end` | End contest for all |

---

## 🎨 UI Pages

- **Login** — dark themed entry with name/team input
- **Pre-start** — rules summary + "Start" button
- **Game** — large countdown timer, room progress dots, story panel, problem description, code editor, live submit feedback with animated unlock transitions
- **Leaderboard** — real-time via Socket.io, ranked table
- **Admin** — statistics cards, live leaderboard, participant details with room/wrong-attempt info, contest start/end controls

---

## ⚙ Tech Stack

| Component | Technology |
|-----------|------------|
| Backend | Node.js + Express |
| Database | MySQL |
| Real-time | Socket.io |
| Code Execution | Judge0 API |
| Frontend | Vanilla HTML/CSS/JS |
| Styling | Custom dark theme (Orbitron + Inter fonts) |
