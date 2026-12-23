import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the provided URI or default local instance.
 * @param {string} uri - MongoDB connection string
 */
export async function connectDB(uri) {
  const isHosted = Boolean(process.env.RENDER || process.env.NODE_ENV === 'production');
  const mongoUri = uri || process.env.MONGO_URI || (!isHosted ? 'mongodb://127.0.0.1:27017/school_os' : '');
  if (!mongoUri) {
    throw new Error(
      'MONGO_URI environment variable is missing. Set MONGO_URI to your MongoDB Atlas connection string in your hosting provider Environment Variables.'
    );
  }
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(mongoUri);
  return conn;
}
