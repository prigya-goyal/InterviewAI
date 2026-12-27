/**
 * Runs candidate code on Judge0, an isolated code-execution service.
 *
 * Candidate code must NEVER run on this server: it could read our environment
 * variables (database password, API keys). If Judge0 is unavailable we return
 * an error instead of guessing a result.
 */
const axios = require('axios');
const crypto = require('crypto');
const ApiError = require('../utils/ApiError');
const { buildProgram } = require('./driverService');
const { JUDGE0_API_URL, JUDGE0_API_KEY, JUDGE0_API_HOST } = require('../config/env');

// Judge0 CE language IDs
const LANGUAGE_IDS = {
  cpp: 54, // C++ (GCC 9.2.0)
  java: 62, // Java (OpenJDK 13.0.1)
  python: 71, // Python (3.8.1)
  javascript: 63, // JavaScript (Node.js 12.14.0)
};

const STATUS = { ACCEPTED: 3, TIME_LIMIT: 5, COMPILE_ERROR: 6, INTERNAL_ERROR: 13 };

const encode = (text) => Buffer.from(text, 'utf8').toString('base64');
const decode = (text) => (text ? Buffer.from(text, 'base64').toString('utf8') : '');

async function sendToJudge0(languageId, source) {
  if (!JUDGE0_API_URL) {
    throw new ApiError(503, 'Code execution is not set up on this server.');
  }
  try {
    const { data } = await axios.post(
      `${JUDGE0_API_URL}/submissions?base64_encoded=true&wait=true`,
      { source_code: encode(source), language_id: languageId, cpu_time_limit: 5 },
      {
        timeout: 30000,
        headers: JUDGE0_API_KEY ? { 'X-RapidAPI-Key': JUDGE0_API_KEY, 'X-RapidAPI-Host': JUDGE0_API_HOST } : {},
      }
    );
    return data;
  } catch (err) {
    const status = err.response?.status;
    console.error(`[judge0] request failed: ${status || err.code || err.message}`);
    throw new ApiError(
      503,
      status === 429
        ? 'The code runner has reached its usage limit. Please try again later.'
        : 'The code runner is unavailable right now. Your code was not judged. Please try again.'
    );
  }
}

/** Reads the marked result lines the driver printed. */
function readResults(stdout, marker) {
  const found = new Map();
  for (const line of stdout.split('\n')) {
    if (!line.startsWith(marker)) continue;
    const match = line.slice(marker.length).match(/^(\d+):(ok|error):(.*)$/);
    if (match) found.set(Number(match[1]), { ok: match[2] === 'ok', value: match[3].trim() });
  }
  return found;
}

function canonical(json, ignoreOrder) {
  try {
    const value = JSON.parse(json);
    if (ignoreOrder && Array.isArray(value)) return JSON.stringify(value.map((v) => JSON.stringify(v)).sort());
    return JSON.stringify(value);
  } catch (err) {
    return json;
  }
}

/**
 * Runs one submission against the given test cases and reports what actually
 * happened. Used by both "Run" (visible cases) and "Submit" (all cases).
 */
async function runAgainstTestCases({ language, code, problem, testCases }, send = sendToJudge0) {
  if (!LANGUAGE_IDS[language]) throw new ApiError(400, `Unsupported language: ${language}`);
  if (!testCases.length) throw new ApiError(400, 'This problem has no test cases yet.');

  // Random, so a candidate's own print statements cannot be mistaken for a result.
  const marker = `@@${crypto.randomBytes(8).toString('hex')}@@`;
  const source = buildProgram({
    language,
    signature: problem.signature,
    inputs: testCases.map((tc) => tc.input),
    code,
    marker,
  });

  const raw = await send(LANGUAGE_IDS[language], source);
  const statusId = raw?.status?.id;
  if (!statusId || statusId < STATUS.ACCEPTED || statusId >= STATUS.INTERNAL_ERROR) {
    throw new ApiError(503, 'The code runner could not finish. Your code was not judged. Please try again.');
  }

  const found = readResults(decode(raw.stdout), marker);
  const programError =
    statusId === STATUS.COMPILE_ERROR
      ? decode(raw.compile_output)
      : statusId === STATUS.TIME_LIMIT
      ? 'Time limit exceeded'
      : decode(raw.stderr) || raw.status.description;

  const results = testCases.map((tc, i) => {
    const r = found.get(i);
    const expected = tc.expectedOutput.trim();
    return {
      passed: Boolean(r?.ok) && canonical(r.value, problem.ignoreOrder) === canonical(expected, problem.ignoreOrder),
      input: tc.input,
      expectedOutput: expected,
      actualOutput: r?.ok ? r.value : '',
      stderr: (r ? (r.ok ? '' : r.value) : programError).slice(0, 2000),
      runtimeMs: null, // Judge0 times the whole program, not each case
      isHidden: tc.isHidden,
    };
  });

  let overallStatus = 'Wrong Answer';
  if (statusId === STATUS.COMPILE_ERROR) overallStatus = 'Compilation Error';
  else if (results.every((r) => r.passed)) overallStatus = 'Accepted';
  else if (statusId === STATUS.TIME_LIMIT) overallStatus = 'Time Limit Exceeded';
  else if (results.some((r) => r.stderr)) overallStatus = 'Runtime Error';

  return { overallStatus, runtimeMs: Math.round(parseFloat(raw.time || 0) * 1000), results };
}

module.exports = { runAgainstTestCases, LANGUAGE_IDS };
