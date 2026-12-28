/**
 * Built-in companies. The problems and questions are practice sets chosen by
 * topic to fit each company. They are not lists of real interview questions,
 * and the app says so on the page.
 */
const hr = (category, question) => ({ category, question });
const design = (difficulty, question) => ({ difficulty, question });

const GENERAL = [hr('general', 'Tell me about yourself.')];

module.exports = [
  {
    name: 'Google',
    slug: 'google',
    description: 'Frequently emphasizes algorithms, system design, and Googleyness.',
    problems: ['longest-substring-without-repeating-characters', 'number-of-islands', 'course-schedule', 'search-in-rotated-sorted-array', 'merge-k-sorted-lists', 'trapping-rain-water'],
    hrQuestions: [
      ...GENERAL,
      hr('ambiguity', 'Tell me about a problem you had to solve when the requirements were unclear.'),
      hr('teamwork', 'Describe a time you helped a teammate succeed.'),
      hr('general', 'Which Google product would you improve, and how?'),
    ],
    systemDesignQuestions: [
      design('Medium', 'Design search autocomplete.'),
      design('Medium', 'Design a file storage service like Google Drive.'),
      design('Hard', 'Design a web crawler.'),
    ],
  },
  {
    name: 'Amazon',
    slug: 'amazon',
    description: 'Leadership Principles drive both HR and technical rounds.',
    problems: ['two-sum', 'best-time-to-buy-and-sell-stock', 'product-of-array-except-self', 'binary-tree-level-order-traversal', 'number-of-islands', 'merge-k-sorted-lists'],
    hrQuestions: [
      ...GENERAL,
      hr('ownership', 'Tell me about a time you took on something outside your own responsibility.'),
      hr('customer', 'Describe a decision you made with the customer or user in mind.'),
      hr('conflict', 'Tell me about a time you disagreed with a decision. What did you do?'),
    ],
    systemDesignQuestions: [
      design('Easy', 'Design a shopping cart service.'),
      design('Medium', 'Design a product recommendation service.'),
      design('Hard', 'Design an order system that never sells more items than are in stock.'),
    ],
  },
  {
    name: 'Microsoft',
    slug: 'microsoft',
    description: 'Broad DSA coverage with a strong focus on clean code.',
    problems: ['reverse-linked-list', 'valid-parentheses', 'maximum-depth-of-binary-tree', 'validate-binary-search-tree', 'maximum-subarray', 'merge-intervals'],
    hrQuestions: [
      ...GENERAL,
      hr('growth', 'Tell me about a mistake you made and what you learned from it.'),
      hr('teamwork', 'Describe a project where you worked with people who had very different views.'),
      hr('general', 'Which technology have you taught yourself recently, and how?'),
    ],
    systemDesignQuestions: [
      design('Easy', 'Design a URL shortening service.'),
      design('Medium', 'Design a team chat like Microsoft Teams.'),
      design('Hard', 'Design a document editor that several people can use at the same time.'),
    ],
  },
  {
    name: 'Meta',
    slug: 'meta',
    description: 'Meta values speed, scalability, and deep analytical reasoning.',
    problems: ['valid-palindrome', 'merge-intervals', 'product-of-array-except-self', 'binary-tree-level-order-traversal', 'container-with-most-water', 'number-of-islands'],
    hrQuestions: [
      ...GENERAL,
      hr('speed', 'Tell me about a time you had to choose between speed and quality.'),
      hr('conflict', 'Describe a disagreement with a teammate and how it ended.'),
      hr('impact', 'Which of your projects had the most impact, and how do you know?'),
    ],
    systemDesignQuestions: [
      design('Medium', 'Design a news feed.'),
      design('Medium', 'Design a real-time messaging system like WhatsApp.'),
      design('Hard', 'Design a live comments feature for videos with millions of viewers.'),
    ],
  },
  {
    name: 'Apple',
    slug: 'apple',
    description: 'Deep dives into system details and technical quality.',
    problems: ['contains-duplicate', 'reverse-linked-list', 'valid-anagram', 'invert-binary-tree', 'search-in-rotated-sorted-array', 'maximum-subarray'],
    hrQuestions: [
      ...GENERAL,
      hr('quality', 'Tell me about a detail in your work that most people would not have noticed.'),
      hr('privacy', 'How would you design a feature so that it collects as little user data as possible?'),
      hr('general', 'Which Apple product do you use most, and what would you change?'),
    ],
    systemDesignQuestions: [
      design('Easy', 'Design a notes app that also works offline.'),
      design('Medium', 'Design photo sync across several devices.'),
      design('Hard', 'Design a push notification service.'),
    ],
  },
  {
    name: 'Netflix',
    slug: 'netflix',
    description: 'Freedom and responsibility drive senior-level technical interviews.',
    problems: ['merge-intervals', 'longest-substring-without-repeating-characters', 'course-schedule', 'coin-change', 'binary-search', 'merge-k-sorted-lists'],
    hrQuestions: [
      ...GENERAL,
      hr('feedback', 'Tell me about the hardest feedback you have received.'),
      hr('judgment', 'Describe a decision you made without asking for approval.'),
      hr('general', 'What kind of team helps you do your best work?'),
    ],
    systemDesignQuestions: [
      design('Easy', 'Design a "continue watching" feature.'),
      design('Medium', 'Design a movie recommendation service.'),
      design('Hard', 'Design a video streaming platform.'),
    ],
  },
  {
    name: 'Adobe',
    slug: 'adobe',
    description: 'Strong core computer science fundamentals and product design.',
    problems: ['two-sum', 'longest-common-prefix', 'climbing-stairs', 'valid-parentheses', 'maximum-subarray', 'coin-change'],
    hrQuestions: [
      ...GENERAL,
      hr('creativity', 'Tell me about a creative solution you found for a technical problem.'),
      hr('leadership', 'How do you decide what to work on when several deadlines are close together?'),
      hr('general', 'Which Adobe product would you like to work on, and why?'),
    ],
    systemDesignQuestions: [
      design('Easy', 'Design an undo and redo feature for an image editor.'),
      design('Medium', 'Design cloud storage for large design files with version history.'),
      design('Hard', 'Design a service that processes millions of images.'),
    ],
  },
  {
    name: 'Atlassian',
    slug: 'atlassian',
    description: 'Heavy values-alignment interviewing alongside solid coding skills.',
    problems: ['valid-anagram', 'binary-search', 'best-time-to-buy-and-sell-stock', 'merge-intervals', 'course-schedule', 'validate-binary-search-tree'],
    hrQuestions: [
      ...GENERAL,
      hr('openness', 'Tell me about a time you shared bad news openly.'),
      hr('teamwork', 'Describe a time you put the goal of the team before your own.'),
      hr('change', 'Tell me about something you improved without being asked.'),
    ],
    systemDesignQuestions: [
      design('Easy', 'Design a voting feature for issues.'),
      design('Medium', 'Design an issue tracker like Jira.'),
      design('Hard', 'Design permissions for a wiki with thousands of teams.'),
    ],
  },
  {
    name: 'Uber',
    slug: 'uber',
    description: 'Real-time dispatch, location data scaling, and concurrency.',
    problems: ['number-of-islands', 'course-schedule', 'best-time-to-buy-and-sell-stock', 'container-with-most-water', 'coin-change', 'trapping-rain-water'],
    hrQuestions: [
      ...GENERAL,
      hr('pressure', 'Tell me about a time something broke and you had to fix it quickly.'),
      hr('data', 'Describe a decision you changed after looking at data.'),
      hr('general', 'How would you make a ride safer for riders and drivers?'),
    ],
    systemDesignQuestions: [
      design('Medium', 'Design a service that finds nearby drivers.'),
      design('Medium', 'Design live location tracking for a trip.'),
      design('Hard', 'Design a ride-matching system like Uber.'),
    ],
  },
];
