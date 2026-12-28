const mongoose = require('mongoose');
const problemsData = require('../data/problems');
const companiesData = require('../data/companies');
const connectDB = require('../config/db');
const Problem = require('../models/Problem');
const Company = require('../models/Company');
const Badge = require('../models/Badge');
const Achievement = require('../models/Achievement');
const Contest = require('../models/Contest');

const badgesData = [
  { key: 'first_solve', name: 'First Blood', description: 'Solved your first problem.', tier: 'bronze' },
  { key: 'streak_7', name: 'On a Roll', description: '7-day coding streak.', tier: 'silver' },
  { key: 'century', name: 'Centurion', description: 'Solved 100 problems.', tier: 'gold' },
];

const achievementsData = [
  { key: 'first_blood', title: 'First Blood', description: 'Solve your first problem', xpReward: 10, criteria: { type: 'problems_solved', threshold: 1 } },
  { key: 'streak_master', title: 'Streak Master', description: 'Maintain a 30-day streak', xpReward: 100, criteria: { type: 'streak', threshold: 30 } },
  { key: 'interview_ace', title: 'Interview Ace', description: 'Complete 10 mock interviews', xpReward: 75, criteria: { type: 'interviews_completed', threshold: 10 } },
];

// Until December 2026 every company had these same questions and only Two Sum.
const OLD_HR = 'Tell me about yourself.|Why do you want to join our company?|Describe a time you solved a complex technical conflict in a team.|How do you handle deadlines and project prioritization?';
const OLD_DESIGN = 'Design a URL shortening service like TinyURL.|Design a real-time messaging system like WhatsApp.|Design a video streaming platform like Netflix.';
const questions = (list) => list.map((q) => q.question).join('|');

const DAY = 24 * 60 * 60 * 1000;

/** Monday 00:00 UTC of the current week. */
function weekStart(now = new Date()) {
  const day = (now.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - day));
}

/**
 * Adds built-in content that is missing. Runs at every start and is safe to
 * repeat: it never deletes anything and never overwrites a problem that
 * already has a signature, so admin edits and submissions are kept.
 */
async function syncCatalogue() {
  // Drops indexes the schema no longer has. An old text index on `tags` made
  // MongoDB reject every problem.
  await Problem.syncIndexes();

  let added = 0;
  for (const problem of problemsData) {
    const existing = await Problem.findOne({ slug: problem.slug });
    if (!existing) {
      await Problem.create(problem);
      added += 1;
    } else if (!existing.signature?.name) {
      existing.set(problem); // from before problems had signatures
      await existing.save();
    } else if (!existing.editorial) {
      existing.editorial = problem.editorial;
      await existing.save();
    }
  }
  const idBySlug = new Map((await Problem.find().select('slug')).map((p) => [p.slug, p._id]));
  const twoSum = String(idBySlug.get('two-sum'));
  for (const { problems, ...data } of companiesData) {
    const frequentProblems = problems.map((slug) => idBySlug.get(slug)).filter(Boolean);
    const company = await Company.findOne({ slug: data.slug });
    if (!company) {
      await Company.create({ ...data, frequentProblems });
      continue;
    }
    // Replace the old identical content, but nothing an admin has changed.
    if (company.frequentProblems.length === 1 && String(company.frequentProblems[0]) === twoSum) {
      company.frequentProblems = frequentProblems;
    }
    if (questions(company.hrQuestions) === OLD_HR) company.hrQuestions = data.hrQuestions;
    if (questions(company.systemDesignQuestions) === OLD_DESIGN) company.systemDesignQuestions = data.systemDesignQuestions;
    await company.save();
  }
  for (const badge of badgesData) {
    if (!(await Badge.exists({ key: badge.key }))) await Badge.create(badge);
  }
  for (const achievement of achievementsData) {
    if (!(await Achievement.exists({ key: achievement.key }))) await Achievement.create(achievement);
  }

  // One contest per week, so there is always a live one.
  const start = weekStart();
  const slug = `weekly-${start.toISOString().slice(0, 10)}`;
  if (!(await Contest.exists({ slug }))) {
    const offset = Math.round(start.getTime() / (7 * DAY)) * 3;
    const slugs = [0, 1, 2].map((i) => problemsData[(offset + i) % problemsData.length].slug);
    const problems = await Problem.find({ slug: { $in: slugs } });
    await Contest.create({
      title: `Weekly Contest, ${start.toISOString().slice(0, 10)}`,
      slug,
      description: 'Three problems, open all week. Register, then solve them from this page.',
      startTime: start,
      endTime: new Date(start.getTime() + 7 * DAY - 1),
      durationMinutes: 90,
      problems: problems.map((p) => p._id),
    });
  }
  console.log(`[seed] Catalogue is up to date (${added} problems added).`);
}

if (require.main === module) {
  connectDB()
    .then(syncCatalogue)
    .then(() => mongoose.connection.close())
    .catch((err) => {
      console.error('[seed] Failed:', err.message);
      process.exit(1);
    });
}

module.exports = { syncCatalogue, weekStart };
