/**
 * Runs the real API against a real database. Needs TEST_MONGO_URI (GitHub
 * Actions sets it); without it these tests are skipped. Uses its own database.
 */
const uri = process.env.TEST_MONGO_URI;
Object.assign(process.env, { NODE_ENV: 'test', JWT_SECRET: 'test-secret', GEMINI_API_KEY: 'test', OPENAI_API_KEY: '' });
const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const mongoose = require('mongoose');
const { localSend } = require('./localRunner');

console.error = () => {};
test('API', { skip: !uri && 'TEST_MONGO_URI is not set' }, async (t) => {
  // A stand-in for Judge0 that can be switched off.
  let judgeUp = true;
  const judge = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', async () => {
      if (!judgeUp) return res.writeHead(500).end();
      const { source_code, language_id } = JSON.parse(body);
      res.setHeader('content-type', 'application/json');
      return res.end(JSON.stringify(await localSend(language_id, Buffer.from(source_code, 'base64').toString())));
    });
  });
  await new Promise((r) => judge.listen(0, r));
  process.env.JUDGE0_API_URL = `http://127.0.0.1:${judge.address().port}`;

  const app = require('../src/app');
  const { syncCatalogue } = require('../src/utils/seed');
  const ai = require('../src/services/openaiService');
  const User = require('../src/models/User');
  const Problem = require('../src/models/Problem');
  const Submission = require('../src/models/Submission');
  const Interview = require('../src/models/Interview');
  const Contest = require('../src/models/Contest');

  let aiReply = null;
  ai.providers[0].client = {
    chat: { completions: { create: async () => {
      if (!aiReply) throw new Error('down');
      return { choices: [{ message: { content: aiReply } }] };
    } } },
  };

  const server = http.createServer(app);
  // Registered before anything can fail, so a failure never leaves the run hanging.
  t.after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    server.close();
    judge.close();
  });

  await mongoose.connect(uri, { dbName: `interviewai_test_${process.pid}` });
  // Live databases still have this index from older versions. MongoDB refuses
  // to store tags (an array) under it, so the sync has to remove it first.
  await Problem.init();
  await Problem.collection.createIndex({ title: 'text', tags: 1, difficulty: 1 });
  await syncCatalogue();
  await new Promise((r) => server.listen(0, r));

  let token;
  const call = async (method, path, body) => {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
      method,
      headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };

  await t.test('the first person to sign up is a normal user, not an admin', async () => {
    const res = await call('POST', '/auth/signup', { name: 'A', email: 'a@example.com', password: 'Passw0rd!', role: 'admin' });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.user.role, 'user');
    token = res.body.token;
    assert.strictEqual((await call('GET', '/admin/users')).status, 403);
  });

  await t.test('syncing the catalogue twice changes nothing and keeps admin edits', async () => {
    await Problem.updateOne({ slug: 'binary-search' }, { statement: 'Edited by an admin' });
    const before = await Problem.countDocuments();
    await syncCatalogue();
    assert.strictEqual(before, 25);
    assert.strictEqual(await Problem.countDocuments(), 25);
    assert.strictEqual((await Problem.findOne({ slug: 'binary-search' })).statement, 'Edited by an admin');
  });

  await t.test('every problem can be reached through the pages of the list', async () => {
    const seen = new Set();
    let page = 1;
    let pages;
    do {
      const { body } = await call('GET', `/problems?page=${page}`);
      body.problems.forEach((p) => seen.add(p.slug));
      pages = body.pages;
      page += 1;
    } while (page <= pages);
    assert.strictEqual(seen.size, 25);
  });

  await t.test('companies have their own practice sets, old ones are upgraded, admin edits are kept', async () => {
    const Company = require('../src/models/Company');
    const twoSum = await Problem.findOne({ slug: 'two-sum' });
    const old = [
      'Tell me about yourself.',
      'Why do you want to join our company?',
      'Describe a time you solved a complex technical conflict in a team.',
      'How do you handle deadlines and project prioritization?',
    ].map((question) => ({ question }));
    await Company.updateOne({ slug: 'google' }, { frequentProblems: [twoSum._id], hrQuestions: old });
    await Company.updateOne({ slug: 'uber' }, { frequentProblems: [], hrQuestions: [{ question: 'Mine' }] });
    await syncCatalogue();

    const { companies } = (await call('GET', '/companies')).body;
    assert.strictEqual(companies.length, 9);
    const google = (await call('GET', '/companies/google')).body.company;
    assert.strictEqual(google.frequentProblems.length, 6);
    assert.ok(google.hrQuestions.every((q) => q.question !== old[1].question));
    const uber = (await call('GET', '/companies/uber')).body.company;
    assert.strictEqual(uber.frequentProblems.length, 0);
    assert.strictEqual(uber.hrQuestions[0].question, 'Mine');
    for (const company of companies.filter((c) => c.slug !== 'uber')) {
      const { Easy, Medium, Hard } = company.problemCounts;
      assert.strictEqual(Easy + Medium + Hard, 6, company.name);
    }
  });

  await t.test('old problems without a signature are upgraded in place', async () => {
    const old = await Problem.findOne({ slug: 'two-sum' });
    await Problem.collection.updateOne({ _id: old._id }, { $unset: { signature: 1 }, $set: { testCases: [] } });
    await syncCatalogue();
    const now = await Problem.findById(old._id);
    assert.strictEqual(now.signature.name, 'twoSum');
    assert.strictEqual(now.testCases.length, 5);
  });

  const good = 'def climb_stairs(n):\n    a, b = 1, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a';

  await t.test('a correct submission is accepted, and hidden cases stay hidden', async () => {
    const res = await call('POST', '/problems/climbing-stairs/submit', { language: 'python', code: good });
    assert.strictEqual(res.body.overallStatus, 'Accepted');
    const hidden = res.body.results.filter((r) => r.isHidden);
    assert.ok(hidden.length > 0);
    assert.ok(hidden.every((r) => r.input === undefined && r.expectedOutput === undefined));
    assert.strictEqual((await User.findOne({ email: 'a@example.com' })).problemsSolved, 1);

    const problem = await call('GET', '/problems/climbing-stairs');
    assert.ok(problem.body.problem.testCases.every((tc) => !tc.isHidden));
    const history = await call('GET', '/problems/climbing-stairs/submissions');
    assert.strictEqual(history.body.submissions.length, 1);
    assert.strictEqual(history.body.submissions[0].testResults, undefined);
  });

  await t.test('when Judge0 is down nothing is judged or saved', async () => {
    judgeUp = false;
    const before = await Submission.countDocuments();
    const res = await call('POST', '/problems/climbing-stairs/submit', { language: 'java', code: good });
    judgeUp = true;
    assert.strictEqual(res.status, 503);
    assert.strictEqual(await Submission.countDocuments(), before);
  });

  await t.test('solving a contest problem counts towards the contest', async () => {
    const contest = await Contest.findOne({ slug: /^weekly-/ }).populate('problems');
    assert.strictEqual(contest.problems.length, 3);
    await Contest.updateOne({ _id: contest._id }, { $addToSet: { problems: (await Problem.findOne({ slug: 'climbing-stairs' }))._id } });
    assert.strictEqual((await call('POST', `/contests/${contest.slug}/register`)).status, 200);
    await call('POST', '/problems/climbing-stairs/submit', { language: 'python', code: good, contestId: contest._id });
    const board = await call('GET', `/contests/${contest.slug}/leaderboard`);
    assert.strictEqual(board.body.leaderboard[0].score, 100);
  });

  await t.test('interviews: AI failures are visible and nothing is made up', async () => {
    assert.strictEqual((await call('POST', '/interviews/start', { type: 'dsa' })).status, 503);
    assert.strictEqual(await Interview.countDocuments(), 0);

    aiReply = 'Welcome. How would you solve this?';
    const id = (await call('POST', '/interviews/start', { type: 'dsa' })).body.interview._id;
    assert.strictEqual((await call('POST', `/interviews/${id}/end`)).status, 400); // nothing to score
    assert.strictEqual((await call('POST', `/interviews/${id}/message`, { message: 'Use a hash map' })).status, 200);

    aiReply = null;
    assert.strictEqual((await call('POST', `/interviews/${id}/end`)).status, 503);
    assert.strictEqual((await Interview.findById(id)).status, 'in_progress');

    aiReply = JSON.stringify({
      overallScore: 41, communicationScore: 40, codingScore: 42, problemSolvingScore: 43, timeManagementScore: 44, confidenceScore: 45,
      strengths: [], weaknesses: ['Too short'], improvementSuggestions: [],
    });
    const ended = await call('POST', `/interviews/${id}/end`);
    assert.strictEqual(ended.body.interview.evaluation.overallScore, 41);
    assert.strictEqual(ended.body.interview.status, 'completed');
  });

  await t.test('dashboard and analytics are computed from real submissions', async () => {
    const dash = (await call('GET', '/users/me/dashboard')).body.dashboard;
    assert.strictEqual(dash.accuracy, 100);
    assert.strictEqual(dash.weeklyActivity.at(-1).submissions, 2);
    assert.ok(dash.nextProblems.length === 3 && dash.nextProblems.every((p) => p.slug !== 'climbing-stairs'));
    const stats = (await call('GET', '/users/me/analytics')).body.analytics;
    assert.deepStrictEqual(stats.byDifficulty[0], { difficulty: 'Easy', total: 12, solved: 1 });
    assert.strictEqual((await call('GET', '/auth/me')).body.user.badges[0].name, 'First Blood');
  });

  await t.test('problems that already existed get their editorial, admin edits are kept', async () => {
    await Problem.updateOne({ slug: 'two-sum' }, { editorial: '' });
    await Problem.updateOne({ slug: 'merge-intervals' }, { editorial: 'Mine' });
    await syncCatalogue();
    assert.match((await Problem.findOne({ slug: 'two-sum' })).editorial, /def two_sum/);
    assert.strictEqual((await Problem.findOne({ slug: 'merge-intervals' })).editorial, 'Mine');
  });

  await t.test('demo accounts have sample data, no special rights, and expire', async () => {
    const mine = token;
    const demo = (await call('POST', '/auth/demo')).body;
    assert.strictEqual(demo.user.role, 'user');
    assert.strictEqual(demo.user.isGuest, true);
    assert.strictEqual(demo.user.password, undefined);
    assert.strictEqual(demo.user.problemsSolved, 4);
    token = demo.token;
    assert.strictEqual((await call('GET', '/admin/users')).status, 403);
    const dash = (await call('GET', '/users/me/dashboard')).body.dashboard;
    assert.ok(dash.weeklyActivity.length >= 3);
    const board = (await call('GET', '/leaderboard')).body.leaderboard;
    assert.ok(board.length > 0 && board.every((u) => u._id !== demo.user._id));

    // A day later, the next visitor's demo removes this one and nobody else.
    await User.collection.updateOne(
      { _id: new mongoose.Types.ObjectId(demo.user._id) },
      { $set: { createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000) } }
    );
    const real = await Submission.countDocuments({ user: { $ne: demo.user._id } });
    const next = (await call('POST', '/auth/demo')).body;
    assert.notStrictEqual(next.user._id, demo.user._id);
    assert.strictEqual(await User.exists({ _id: demo.user._id }), null);
    assert.strictEqual(await Submission.countDocuments({ user: demo.user._id }), 0);
    assert.strictEqual(await Submission.countDocuments({ user: { $ne: next.user._id } }), real);
    token = mine;
  });

  await t.test('running code is rate limited per user', async () => {
    const statuses = [];
    for (let i = 0; i < 11; i += 1) {
      statuses.push((await call('POST', '/problems/climbing-stairs/run', { language: 'python', code: ' ' })).status);
    }
    assert.ok(statuses.includes(429));
  });
});
