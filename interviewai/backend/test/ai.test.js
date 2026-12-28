process.env.GEMINI_API_KEY = 'test';
process.env.OPENAI_API_KEY = 'test';
const test = require('node:test');
const assert = require('node:assert');
const ai = require('../src/services/openaiService');

console.error = () => {};
/** Makes each provider answer with a fixed text, or fail if given an Error. */
function answers(...replies) {
  const seen = [];
  ai.providers.forEach((provider, i) => {
    provider.client = {
      chat: {
        completions: {
          create: async (request) => {
            seen.push({ provider: provider.name, request });
            if (replies[i] instanceof Error) throw replies[i];
            return { choices: [{ message: { content: replies[i] } }] };
          },
        },
      },
    };
  });
  return seen;
}
const down = new Error('down');
const scores = {
  overallScore: 140, communicationScore: 20, codingScore: 10, problemSolvingScore: -5, timeManagementScore: 30, confidenceScore: 25,
};
const transcript = [
  { speaker: 'ai', message: 'Tell me your approach.' },
  { speaker: 'user', message: 'idk' },
];

test('when the AI is down, every feature reports an error instead of inventing a result', async () => {
  answers(down, down);
  const calls = [
    ai.evaluateInterview({ transcript }),
    ai.analyzeResume({ resumeText: 'x' }),
    ai.explainSubmission({ problemStatement: '', code: '', language: 'python', status: 'Accepted' }),
    ai.getInterviewerTurn({ transcript, candidateInput: 'hi' }),
    ai.getHrInterviewerTurn({ transcript, candidateInput: 'hi' }),
    ai.getSystemDesignInterviewerTurn({ transcript, candidateInput: 'hi' }),
    ai.recommendNextProblems({ recentSubmissions: [], weakTopics: [] }),
    ai.generateRoadmap({ year: '4', targetCompany: 'X', monthsRemaining: 3 }),
  ];
  for (const call of calls) await assert.rejects(call, { statusCode: 503 });
});

test('OpenAI is used when Gemini fails', async () => {
  const seen = answers(down, 'Hello');
  assert.strictEqual(await ai.getInterviewerTurn({ transcript: [], candidateInput: 'hi' }), 'Hello');
  assert.deepStrictEqual(seen.map((s) => s.provider), ['gemini', 'openai']);
});

const detailed = { speaker: 'user', type: 'answer', message: 'I keep a running sum and reset it whenever it drops below zero.' };
const interviewWith = (count) => Array(count).fill(detailed);

test('a short interview cannot get a very high score', async () => {
  const perfect = Object.fromEntries(Object.keys(scores).filter((k) => k.endsWith('Score')).map((k) => [k, 95]));
  const short = { speaker: 'user', type: 'answer', message: 'O(n)' };
  const hint = { ...detailed, type: 'hint' };
  for (const [answers_, expected] of [
    [[short], 60],
    [interviewWith(1), 60],
    [[...interviewWith(2), short, hint], 70],
    [interviewWith(4), 90],
    [interviewWith(5), 95],
  ]) {
    answers(JSON.stringify(perfect));
    const evaluation = await ai.evaluateInterview({ transcript: answers_ });
    assert.strictEqual(evaluation.overallScore, expected);
    assert.strictEqual(evaluation.improvementSuggestions.length, expected < 95 ? 1 : 0);
  }
});

test('scores are kept between 0 and 100', async () => {
  answers(JSON.stringify({ ...scores, strengths: ['a', 5] }));
  const evaluation = await ai.evaluateInterview({ transcript: interviewWith(5) });
  assert.strictEqual(evaluation.overallScore, 100);
  assert.strictEqual(evaluation.problemSolvingScore, 0);
  assert.deepStrictEqual(evaluation.strengths, ['a']);
});

test('an evaluation with a missing score is rejected', async () => {
  answers(JSON.stringify({ ...scores, codingScore: undefined }));
  await assert.rejects(ai.evaluateInterview({ transcript }), { statusCode: 502 });
});

test('the newest answer is sent once, and the conversation starts with the user', async () => {
  const seen = answers('ok');
  await ai.getInterviewerTurn({ transcript, candidateInput: 'use a hash map' });
  const { messages } = seen[0].request;
  assert.deepStrictEqual(messages.map((m) => m.role), ['system', 'user', 'assistant', 'user', 'user']);
  assert.strictEqual(messages.filter((m) => m.content === 'use a hash map').length, 1);
});
