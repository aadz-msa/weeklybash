-- ============================================
-- Escape Room Coding Competition - DB Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS escape_room_coding;
USE escape_room_coding;

-- Participants / Teams
CREATE TABLE participants (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    team_name   VARCHAR(100) NOT NULL,
    session_id  VARCHAR(100) UNIQUE,
    started_at  DATETIME DEFAULT NULL,
    finished_at DATETIME DEFAULT NULL,
    current_room INT DEFAULT 0,
    total_penalty_seconds INT DEFAULT 0,
    is_active   TINYINT(1) DEFAULT 1,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- The 6 coding rooms
CREATE TABLE rooms (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    room_number     INT NOT NULL UNIQUE,
    title           VARCHAR(200) NOT NULL,
    theme_story     TEXT NOT NULL,
    problem_desc    TEXT NOT NULL,
    input_format    TEXT,
    output_format   TEXT,
    constraints_text TEXT,
    sample_input    TEXT,
    sample_output   TEXT,
    difficulty      ENUM('easy','medium','hard') DEFAULT 'medium',
    points          INT DEFAULT 100
);

-- Hidden test cases per room
CREATE TABLE test_cases (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    room_id     INT NOT NULL,
    input_data  TEXT NOT NULL,
    expected    TEXT NOT NULL,
    is_sample   TINYINT(1) DEFAULT 0,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- Every submission
CREATE TABLE submissions (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    participant_id  INT NOT NULL,
    room_id         INT NOT NULL,
    language_id     INT NOT NULL,
    source_code     TEXT NOT NULL,
    is_correct      TINYINT(1) DEFAULT 0,
    total_tests     INT DEFAULT 0,
    passed_tests    INT DEFAULT 0,
    error_message   TEXT,
    submitted_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (participant_id) REFERENCES participants(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- Contest state (singleton row)
CREATE TABLE contest (
    id          INT PRIMARY KEY DEFAULT 1,
    status      ENUM('waiting','running','ended') DEFAULT 'waiting',
    started_at  DATETIME DEFAULT NULL,
    ended_at    DATETIME DEFAULT NULL
);

INSERT INTO contest (id, status) VALUES (1, 'waiting');

-- Leaderboard view (materialised via query)
-- Ranking: rooms_escaped DESC, total_time ASC
-- total_time = (last solve time − start time) + penalty
