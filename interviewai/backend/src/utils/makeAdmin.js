// Usage: npm run make-admin -- you@example.com
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

async function main() {
  const email = (process.argv[2] || '').trim().toLowerCase();
  if (!email) throw new Error('Usage: npm run make-admin -- you@example.com');
  await connectDB();
  const { matchedCount } = await User.updateOne({ email }, { role: 'admin' });
  if (!matchedCount) throw new Error(`No account found for ${email}. Sign up first.`);
  console.log(`${email} is now an admin.`);
}

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.connection.close());
