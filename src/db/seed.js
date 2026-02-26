/* ═══════════════════════════════════════════════
   Seed Script — 6 Escape Rooms with test cases
   Run: npm run db:seed
   ═══════════════════════════════════════════════ */

require('dotenv').config();
const pool = require('./pool');

const rooms = [
    {
        room_number: 1,
        title: 'The Cipher Gate',
        difficulty: 'easy',
        points: 100,
        theme_story: `🏰 You awaken in a dimly lit stone chamber. Ancient runes glow on the walls.
A mechanical door blocks your path — its lock demands you prove your worth with logic.
The inscription reads: <em>"Reverse the ancient words to reveal the key."</em>`,
        problem_desc: `Given a string, reverse it and print the result.`,
        input_format: `A single line containing a string S (1 ≤ |S| ≤ 1000)`,
        output_format: `Print the reversed string.`,
        constraints_text: `1 ≤ |S| ≤ 1000\nS contains only printable ASCII characters.`,
        sample_input: `hello`,
        sample_output: `olleh`,
        test_cases: [
            { input: 'hello', expected: 'olleh' },
            { input: 'abcdef', expected: 'fedcba' },
            { input: 'a', expected: 'a' },
            { input: 'racecar', expected: 'racecar' },
            { input: 'Escape Room', expected: 'mooR epacsE' }
        ]
    },
    {
        room_number: 2,
        title: 'The Number Vault',
        difficulty: 'easy',
        points: 150,
        theme_story: `🔢 The door groans open. You enter a vault lined with golden numbers floating in mid-air.
A voice echoes: <em>"Sum the treasures, but only those that are even shall count."</em>`,
        problem_desc: `Given N integers, print the sum of all even numbers.`,
        input_format: `First line: integer N (1 ≤ N ≤ 1000)\nSecond line: N space-separated integers A_i (-10^6 ≤ A_i ≤ 10^6)`,
        output_format: `Print the sum of all even numbers.`,
        constraints_text: `1 ≤ N ≤ 1000\n-10^6 ≤ A_i ≤ 10^6`,
        sample_input: `5\n1 2 3 4 5`,
        sample_output: `6`,
        test_cases: [
            { input: '5\n1 2 3 4 5', expected: '6' },
            { input: '3\n2 4 6', expected: '12' },
            { input: '4\n1 3 5 7', expected: '0' },
            { input: '1\n0', expected: '0' },
            { input: '6\n-2 3 -4 5 6 -8', expected: '-8' }
        ]
    },
    {
        room_number: 3,
        title: 'The Pattern Chamber',
        difficulty: 'medium',
        points: 200,
        theme_story: `🔮 Holographic patterns swirl around you. The walls pulse with light.
A crystal orb displays: <em>"Find the one that does not belong — the number that appears only once."</em>`,
        problem_desc: `Given an array where every element appears exactly twice except for one, find the element that appears only once.`,
        input_format: `First line: integer N (1 ≤ N ≤ 10^5, N is odd)\nSecond line: N space-separated integers`,
        output_format: `Print the element that appears only once.`,
        constraints_text: `1 ≤ N ≤ 10^5\nN is always odd\nExactly one element appears once, all others appear exactly twice.`,
        sample_input: `5\n2 3 2 4 3`,
        sample_output: `4`,
        test_cases: [
            { input: '5\n2 3 2 4 3', expected: '4' },
            { input: '1\n42', expected: '42' },
            { input: '7\n1 1 2 2 3 3 99', expected: '99' },
            { input: '5\n10 20 10 30 20', expected: '30' },
            { input: '9\n5 7 5 9 7 11 9 13 11', expected: '13' }
        ]
    },
    {
        room_number: 4,
        title: 'The Spiral Staircase',
        difficulty: 'medium',
        points: 250,
        theme_story: `🌀 A spiralling staircase descends into darkness. Each step is inscribed with a number.
The guardian of the stairs whispers: <em>"Tell me how many steps lead to a prime destination."</em>`,
        problem_desc: `Given two integers L and R, count how many prime numbers exist in the range [L, R] (inclusive).`,
        input_format: `A single line containing two integers L and R (1 ≤ L ≤ R ≤ 10^6)`,
        output_format: `Print the count of prime numbers in [L, R].`,
        constraints_text: `1 ≤ L ≤ R ≤ 10^6`,
        sample_input: `10 20`,
        sample_output: `4`,
        test_cases: [
            { input: '10 20', expected: '4' },
            { input: '1 10', expected: '4' },
            { input: '1 1', expected: '0' },
            { input: '2 2', expected: '1' },
            { input: '100 200', expected: '21' }
        ]
    },
    {
        room_number: 5,
        title: 'The Mirror Maze',
        difficulty: 'hard',
        points: 300,
        theme_story: `🪞 Mirrors stretch in every direction, reflecting infinite corridors.
An inscription floats before you: <em>"Find the longest path of reflection — the longest palindromic substring."</em>`,
        problem_desc: `Given a string S, find the length of the longest palindromic substring.`,
        input_format: `A single line containing string S (1 ≤ |S| ≤ 1000)\nS contains only lowercase English letters.`,
        output_format: `Print the length of the longest palindromic substring.`,
        constraints_text: `1 ≤ |S| ≤ 1000\nOnly lowercase English letters.`,
        sample_input: `babad`,
        sample_output: `3`,
        test_cases: [
            { input: 'babad', expected: '3' },
            { input: 'cbbd', expected: '2' },
            { input: 'a', expected: '1' },
            { input: 'aaaaaa', expected: '6' },
            { input: 'abcba', expected: '5' }
        ]
    },
    {
        room_number: 6,
        title: 'The Final Algorithm',
        difficulty: 'hard',
        points: 400,
        theme_story: `⚡ The final chamber hums with energy. Screens display cascading data streams.
The AI guardian speaks: <em>"Solve the ultimate challenge — find the minimum cost path through the grid. Only then shall you be free."</em>`,
        problem_desc: `Given an N×M grid of non-negative integers, find the minimum sum path from the top-left corner (0,0) to the bottom-right corner (N-1,M-1). You can only move right or down.`,
        input_format: `First line: two integers N and M (1 ≤ N, M ≤ 100)\nNext N lines: M space-separated non-negative integers (each ≤ 1000)`,
        output_format: `Print the minimum path sum.`,
        constraints_text: `1 ≤ N, M ≤ 100\n0 ≤ grid[i][j] ≤ 1000`,
        sample_input: `3 3\n1 3 1\n1 5 1\n4 2 1`,
        sample_output: `7`,
        test_cases: [
            { input: '3 3\n1 3 1\n1 5 1\n4 2 1', expected: '7' },
            { input: '1 1\n5', expected: '5' },
            { input: '2 2\n1 2\n3 4', expected: '7' },
            { input: '2 3\n1 2 3\n4 5 6', expected: '12' },
            { input: '3 3\n1 1 1\n1 1 1\n1 1 1', expected: '5' }
        ]
    }
];

async function seed() {
    // Clear existing data
    await pool.query('DELETE FROM test_cases');
    await pool.query('DELETE FROM submissions');
    await pool.query('DELETE FROM rooms');
    await pool.query('DELETE FROM participants');

    for (const r of rooms) {
        const [result] = await pool.query(
            `INSERT INTO rooms (room_number, title, theme_story, problem_desc, input_format, output_format, constraints_text, sample_input, sample_output, difficulty, points)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [r.room_number, r.title, r.theme_story, r.problem_desc, r.input_format, r.output_format, r.constraints_text, r.sample_input, r.sample_output, r.difficulty, r.points]
        );

        const roomId = result.insertId;

        for (const tc of r.test_cases) {
            await pool.query(
                'INSERT INTO test_cases (room_id, input_data, expected, is_sample) VALUES (?, ?, ?, ?)',
                [roomId, tc.input, tc.expected, tc === r.test_cases[0] ? 1 : 0]
            );
        }
    }

    console.log('✔  Seeded 6 rooms with test cases.');
    process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
