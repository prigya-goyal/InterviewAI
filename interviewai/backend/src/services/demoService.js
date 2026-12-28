/**
 * Guest accounts, so visitors can look around without signing up. Each visitor
 * gets their own account with a little sample history. The app labels it as
 * sample data, it stays off the leaderboard, and it is deleted after a day.
 */
const crypto = require('crypto');
const User = require('../models/User');
const Problem = require('../models/Problem');
const Submission = require('../models/Submission');
const Interview = require('../models/Interview');
const Contest = require('../models/Contest');
const { editorials } = require('../data/editorials');
const { xpForDifficulty, levelForXp } = require('../utils/xp');
const { awardBadgesAndAchievements } = require('./gamificationService');

const DAY = 24 * 60 * 60 * 1000;

// [problem, days ago, solved?]
const SAMPLE_HISTORY = [
  ['two-sum', 9, false],
  ['two-sum', 9, true],
  ['contains-duplicate', 6, true],
  ['maximum-subarray', 3, false],
  ['maximum-subarray', 2, true],
  ['binary-search', 1, true],
];

async function removeExpiredGuests() {
  const expired = await User.find({ isGuest: true, createdAt: { $lt: new Date(Date.now() - DAY) } }).distinct('_id');
  if (!expired.length) return;
  await Promise.all([
    Submission.deleteMany({ user: { $in: expired } }),
    Interview.deleteMany({ user: { $in: expired } }),
    Contest.updateMany({ 'participants.user': { $in: expired } }, { $pull: { participants: { user: { $in: expired } } } }),
  ]);
  await User.deleteMany({ _id: { $in: expired } });
}

async function createGuest() {
  await removeExpiredGuests();

  const id = crypto.randomBytes(8).toString('hex');
  const user = new User({
    name: 'Guest',
    email: `guest-${id}@demo.invalid`, // .invalid can never be a real address
    password: crypto.randomBytes(24).toString('hex'),
    isGuest: true,
  });

  const problems = await Problem.find({ slug: { $in: SAMPLE_HISTORY.map(([slug]) => slug) } });
  const bySlug = new Map(problems.map((p) => [p.slug, p]));
  const history = SAMPLE_HISTORY.filter(([slug]) => bySlug.has(slug));

  for (const [slug, , solved] of history) {
    if (!solved) continue;
    user.problemsSolved += 1;
    user.xp += xpForDifficulty(bySlug.get(slug).difficulty);
  }
  user.level = levelForXp(user.xp);
  user.streak = { current: 2, longest: 2, lastActiveDate: new Date(Date.now() - DAY) };
  await user.save();

  await Submission.insertMany(
    history.map(([slug, daysAgo, solved], i) => ({
      user: user._id,
      problem: bySlug.get(slug)._id,
      language: 'python',
      code: solved ? editorials[slug].code : bySlug.get(slug).starterCode.python,
      status: solved ? 'Accepted' : 'Wrong Answer',
      createdAt: new Date(Date.now() - daysAgo * DAY + i * 60000),
    }))
  );
  await awardBadgesAndAchievements(user._id);
  return User.findById(user._id);
}

module.exports = { createGuest, removeExpiredGuests };
