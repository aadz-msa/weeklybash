/* ─── Judge0 Code Execution Service ─── */
const axios = require('axios');

const JUDGE0_URL  = process.env.JUDGE0_API_URL;
const JUDGE0_KEY  = process.env.JUDGE0_API_KEY;
const JUDGE0_HOST = process.env.JUDGE0_API_HOST;

const headers = {
    'Content-Type': 'application/json',
    'X-RapidAPI-Key': JUDGE0_KEY,
    'X-RapidAPI-Host': JUDGE0_HOST
};

/* Language IDs (Judge0 CE):
   54 = C++ 17, 62 = Java, 71 = Python 3, 63 = JavaScript */

/**
 * Submit code and wait for result.
 * Returns { stdout, stderr, status, time, memory }
 */
async function executeCode(sourceCode, languageId, stdin, expectedOutput) {
    // Create submission
    const { data: created } = await axios.post(
        `${JUDGE0_URL}/submissions?base64_encoded=false&wait=true`,
        {
            source_code: sourceCode,
            language_id: languageId,
            stdin: stdin,
            expected_output: expectedOutput,
            cpu_time_limit: 5,
            memory_limit: 256000
        },
        { headers }
    );

    return {
        stdout:  created.stdout || '',
        stderr:  created.stderr || '',
        compile_output: created.compile_output || '',
        status:  created.status,          // { id, description }
        time:    created.time,
        memory:  created.memory
    };
}

/**
 * Run code against an array of test cases.
 * Returns { passed, total, results[] }
 */
async function runTestCases(sourceCode, languageId, testCases) {
    const results = [];
    let passed = 0;

    for (const tc of testCases) {
        try {
            const res = await executeCode(sourceCode, languageId, tc.input_data, tc.expected.trim());
            const ok  = res.status && res.status.id === 3;   // 3 = Accepted
            if (ok) passed++;
            results.push({ ok, status: res.status, time: res.time, error: res.stderr || res.compile_output });
        } catch (err) {
            results.push({ ok: false, status: { id: -1, description: 'Judge Error' }, error: err.message });
        }
    }

    return { passed, total: testCases.length, results };
}

module.exports = { executeCode, runTestCases };
