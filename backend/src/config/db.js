import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the provided URI or default local instance.
 * @param {string} uri - MongoDB connection string
 */
export async function connectDB(uri) {
  const mongoUri = uri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/school_os';
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(mongoUri);
  return conn;
}
