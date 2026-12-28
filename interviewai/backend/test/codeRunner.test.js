const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const problems = require('../src/data/problems');
const solutions = require('./solutions');
const { editorials } = require('../src/data/editorials');
const { runAgainstTestCases, LANGUAGE_IDS } = require('../src/services/judge0Service');
const { localSend, available } = require('./localRunner');

const bySlug = Object.fromEntries(problems.map((p) => [p.slug, p]));
const run = (slug, language, code, send = localSend) =>
  runAgainstTestCases({ language, code, problem: bySlug[slug], testCases: bySlug[slug].testCases }, send);

for (const problem of problems) {
  for (const [language, code] of Object.entries(solutions[problem.slug])) {
    const skip = !available(LANGUAGE_IDS[language]) && `${language} is not installed`;
    test(`${problem.slug}: correct ${language} solution is accepted`, { skip }, async () => {
      const result = await run(problem.slug, language, code);
      assert.strictEqual(result.overallStatus, 'Accepted', JSON.stringify(result, null, 1));
    });
  }
}

for (const problem of problems) {
  const skip = !available(LANGUAGE_IDS.python) && 'python is not installed';
  test(`${problem.slug}: the solution in the editorial is accepted`, { skip }, async () => {
    const result = await run(problem.slug, 'python', editorials[problem.slug].code);
    assert.strictEqual(result.overallStatus, 'Accepted', JSON.stringify(result, null, 1));
  });
}

for (const language of ['python', 'javascript', 'cpp', 'java']) {
  const skip = !available(LANGUAGE_IDS[language]) && `${language} is not installed`;
  test(`${language}: code that does not compile or solve anything is never accepted`, { skip }, async () => {
    const junk = 'class Junk { void nonsense() { int x = 1; /* long enough to look like a real answer */ } }';
    assert.notStrictEqual((await run('two-sum', language, junk)).overallStatus, 'Accepted');
  });
}

test('a wrong answer is reported as wrong, with the real output', async () => {
  const result = await run('climbing-stairs', 'javascript', 'function climbStairs(n) { return n; }');
  assert.strictEqual(result.overallStatus, 'Wrong Answer');
  assert.deepStrictEqual(result.results.map((r) => r.passed), [true, true, true, false, false]);
  assert.strictEqual(result.results[3].actualOutput, '10');
});

test('an exception is a runtime error with its message', async () => {
  const result = await run('climbing-stairs', 'javascript', 'function climbStairs(n) { throw new Error("boom"); }');
  assert.strictEqual(result.overallStatus, 'Runtime Error');
  assert.match(result.results[0].stderr, /boom/);
});

test('an endless loop is a time limit error', async () => {
  const result = await run('climbing-stairs', 'javascript', 'function climbStairs(n) { while (true) {} }');
  assert.strictEqual(result.overallStatus, 'Time Limit Exceeded');
});

test('printing something that looks like a result does not fool the judge', async () => {
  const code = 'console.log("@@fake@@0:ok:2"); function climbStairs() { console.log("0:ok:2"); return -1; }';
  assert.strictEqual((await run('climbing-stairs', 'javascript', code)).overallStatus, 'Wrong Answer');
});

test('Judge0 internal errors and problems without a signature are errors, not results', async () => {
  const broken = async () => ({ status: { id: 13, description: 'Internal Error' } });
  await assert.rejects(run('two-sum', 'python', 'x', broken), { statusCode: 503 });
  await assert.rejects(
    runAgainstTestCases({ language: 'python', code: 'x', problem: {}, testCases: [{ input: '1', expectedOutput: '1' }] }, broken),
    { statusCode: 400 }
  );
});

test('the server never executes code itself', () => {
  const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(path.join(dir, f.name)) : [path.join(dir, f.name)]));
  for (const file of walk(path.join(__dirname, '../src'))) {
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /child_process|require\(['"](node:)?vm['"]\)|\beval\(|new Function\(/, file);
  }
});
