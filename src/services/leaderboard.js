/* ─── Leaderboard scoring service ───
 *
 *  Ranking rules
 *  ─────────────
 *  1. rooms_escaped   DESC   (more rooms = better)
 *  2. total_time      ASC    (less time = better)
 *
 *  total_time = (last_solve_timestamp − started_at) + penalty
 *  penalty    = wrong_attempts × WRONG_SUBMISSION_PENALTY_SECONDS
 */

const pool = require('../db/pool');

const PENALTY = parseInt(process.env.WRONG_SUBMISSION_PENALTY_SECONDS || '120', 10);

async function buildLeaderboard() {
    const [rows] = await pool.query(`
        SELECT
            p.id,
            p.name,
            p.team_name,
            p.current_room                           AS rooms_escaped,
            p.started_at,
            p.total_penalty_seconds,

            /* seconds from start to latest correct solve */
            IFNULL(
                TIMESTAMPDIFF(SECOND, p.started_at,
                    (SELECT MAX(s.submitted_at)
                     FROM submissions s
                     WHERE s.participant_id = p.id AND s.is_correct = 1)
                ), 0
            )                                         AS solve_seconds,

            /* wrong attempt count */
            (SELECT COUNT(*)
             FROM submissions s2
             WHERE s2.participant_id = p.id AND s2.is_correct = 0
            )                                         AS wrong_attempts

        FROM participants p
        WHERE p.is_active = 1
        ORDER BY rooms_escaped DESC,
                 (solve_seconds + p.total_penalty_seconds) ASC
    `);

    return rows.map((r, idx) => ({
        rank:            idx + 1,
        id:              r.id,
        name:            r.name,
        team_name:       r.team_name,
        rooms_escaped:   r.rooms_escaped,
        wrong_attempts:  r.wrong_attempts,
        total_time_sec:  r.solve_seconds + r.total_penalty_seconds,
        penalty_sec:     r.total_penalty_seconds
    }));
}

module.exports = { buildLeaderboard, PENALTY };
