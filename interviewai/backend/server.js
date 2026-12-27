const http = require('http');
const { PORT, NODE_ENV, JWT_SECRET } = require('./src/config/env');
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { syncCatalogue } = require('./src/utils/seed');

async function start() {
  if (!JWT_SECRET || JWT_SECRET.startsWith('replace_with')) {
    throw new Error('JWT_SECRET must be set to a long random string');
  }
  await connectDB();
  await syncCatalogue();

  const httpServer = http.createServer(app);
  httpServer.listen(PORT, () => {
    console.log(`[server] InterviewAI API running in ${NODE_ENV} mode on port ${PORT}`);
  });

  process.on('unhandledRejection', (err) => {
    console.error('[server] Unhandled rejection:', err);
    httpServer.close(() => process.exit(1));
  });
}

start().catch((err) => {
  console.error(`[server] Could not start: ${err.message}`);
  process.exit(1);
});
