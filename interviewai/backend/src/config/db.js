const mongoose = require('mongoose');
const { MONGO_URI, USE_MEMORY_DB } = require('./env');

/**
 * Connects to MongoDB. If that fails the server stops: quietly switching to a
 * temporary database would look fine and then lose everyone's data.
 */
async function connectDB() {
  mongoose.set('strictQuery', true);
  let uri = MONGO_URI;

  if (USE_MEMORY_DB) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    uri = (await MongoMemoryServer.create()).getUri();
    console.warn('[db] USE_MEMORY_DB is on: all data is lost when the server stops.');
  }
  if (!uri) throw new Error('MONGO_URI is not set');

  const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  console.log(`[db] MongoDB connected: ${conn.connection.host}`);
  mongoose.connection.on('error', (err) => console.error(`[db] MongoDB error: ${err.message}`));
  mongoose.connection.on('disconnected', () => console.warn('[db] MongoDB disconnected'));
}

module.exports = connectDB;
