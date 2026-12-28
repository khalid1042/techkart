import mongoose from "mongoose";

// Next.js can reload modules in development, so we cache one connection
// on the global object instead of opening a new connection every time.
const globalForMongoose = globalThis as typeof globalThis & {
  mongooseCache?: Promise<typeof mongoose>;
};

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is missing. Copy .env.example to .env.local and add your MongoDB Atlas URI.");
  }
  if (!globalForMongoose.mongooseCache) {
    globalForMongoose.mongooseCache = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
  }
  return globalForMongoose.mongooseCache;
}
