const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServer = null;

async function connectDB() {
  const mode = process.env.USE_IN_MEMORY_DB || 'auto';
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/voxguard';

  if (mode === 'true') {
    return startInMemoryDB();
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
    console.log(`[DB] Connected to MongoDB at ${uri}`);
    return { mode: 'external', uri };
  } catch (err) {
    if (mode === 'auto') {
      console.log(`[DB] Local MongoDB unavailable (${err.message}). Starting in-memory MongoDB...`);
      return startInMemoryDB();
    }
    throw err;
  }
}

async function startInMemoryDB() {
  memoryServer = await MongoMemoryServer.create();
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  console.log(`[DB] Connected to in-memory MongoDB at ${memUri}`);
  return { mode: 'in-memory', uri: memUri };
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
