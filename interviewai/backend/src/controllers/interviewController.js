const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Interview = require('../models/Interview');
const Problem = require('../models/Problem');
const Company = require('../models/Company');
const ai = require('../services/openaiService');
const { awardBadgesAndAchievements } = require('../services/gamificationService');

const TURN = {
  dsa: 'getInterviewerTurn',
  hr: 'getHrInterviewerTurn',
  system_design: 'getSystemDesignInterviewerTurn',
};

async function findMine(req) {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id }).populate('company', 'name');
  if (!interview) throw new ApiError(404, 'Interview not found.');
  return interview;
}

// POST /api/interviews/start   { type: 'dsa'|'hr'|'system_design', companyId? }
const startInterview = asyncHandler(async (req, res) => {
  const { type = 'dsa', companyId } = req.body;
  if (!Object.hasOwn(TURN, type)) throw new ApiError(400, 'Unknown interview type.');
  const company = companyId ? await Company.findById(companyId) : null;

  let problem = null;
  if (type === 'dsa') {
    let filter = { difficulty: { $ne: 'Hard' } };
    let count = 0;
    if (company?.frequentProblems.length) {
      const fromCompany = { ...filter, _id: { $in: company.frequentProblems } };
      count = await Problem.countDocuments(fromCompany);
      if (count) filter = fromCompany;
    }
    if (!count) count = await Problem.countDocuments(filter);
    problem = await Problem.findOne(filter).skip(Math.floor(Math.random() * count));
  }

  // Ask the AI first, so a failure does not leave an empty interview behind.
  const intro = await ai[TURN[type]]({
    transcript: [],
    currentProblem: problem,
    candidateInput: '[Interview started]',
    company: company?.name,
  });

  const interview = await Interview.create({
    user: req.user._id,
    type,
    company: company?._id || null,
    problems: problem ? [problem._id] : [],
    transcript: [{ speaker: 'ai', message: intro, type: 'intro' }],
  });
  res.status(201).json({ success: true, interview });
});

// POST /api/interviews/:id/message   { message, type: 'answer'|'hint' }
const postMessage = asyncHandler(async (req, res) => {
  const interview = await findMine(req);
  if (interview.status !== 'in_progress') throw new ApiError(400, 'This interview has already ended.');

  const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
  if (!message) throw new ApiError(400, 'Write an answer first.');
  if (message.length > 10000) throw new ApiError(400, 'That answer is too long.');
  if (interview.transcript.length >= 100) throw new ApiError(400, 'This interview is long enough. Please end it to see your results.');
  const type = req.body.type === 'hint' ? 'hint' : 'answer';

  const reply = await ai[TURN[interview.type]]({
    transcript: interview.transcript,
    currentProblem: interview.problems.length ? await Problem.findById(interview.problems.at(-1)) : null,
    candidateInput: message,
    requestedHint: type === 'hint',
    company: interview.company?.name,
  });

  interview.transcript.push({ speaker: 'user', message, type });
  interview.transcript.push({ speaker: 'ai', message: reply, type: type === 'hint' ? 'hint' : 'question' });
  await interview.save();
  res.json({ success: true, message: reply, interview });
});

// POST /api/interviews/:id/end
const endInterview = asyncHandler(async (req, res) => {
  const interview = await findMine(req);
  if (interview.status !== 'in_progress') throw new ApiError(400, 'This interview has already ended.');
  if (!interview.transcript.some((t) => t.speaker === 'user' && t.type !== 'hint')) {
    throw new ApiError(400, 'Answer at least one question first, so there is something to score.');
  }

  const endedAt = new Date();
  const durationSeconds = Math.round((endedAt - interview.startedAt) / 1000);
  // If scoring fails, the interview stays open and the candidate can try again.
  interview.evaluation = await ai.evaluateInterview({
    transcript: interview.transcript,
    type: interview.type,
    durationSeconds,
  });
  Object.assign(interview, { status: 'completed', endedAt, durationSeconds });
  await interview.save();

  const unlocked = await awardBadgesAndAchievements(req.user._id);
  res.json({ success: true, interview, unlocked });
});

// GET /api/interviews
const listMyInterviews = asyncHandler(async (req, res) => {
  const interviews = await Interview.find({ user: req.user._id })
    .sort('-createdAt')
    .populate('problems', 'title difficulty')
    .populate('company', 'name logoUrl');
  res.json({ success: true, interviews });
});

// GET /api/interviews/:id
const getInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id })
    .populate('problems', 'title slug difficulty')
    .populate('company', 'name logoUrl');
  if (!interview) throw new ApiError(404, 'Interview not found.');
  res.json({ success: true, interview });
});

module.exports = { startInterview, postMessage, endInterview, listMyInterviews, getInterview };
