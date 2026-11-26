const mongoose = require('mongoose');

// Connect to MongoDB. Throws a clear error if MONGO_URI is missing/wrong,
// so the server never starts silently without a database.
const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error(
      'MONGO_URI is not set. Copy server/.env.example to server/.env and set MONGO_URI (local: mongodb://127.0.0.1:27017/eventbook, or a MongoDB Atlas connection string).'
    );
  }
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
};

module.exports = connectDB;
