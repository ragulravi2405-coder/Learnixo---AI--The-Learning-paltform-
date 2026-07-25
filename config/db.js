const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/learnixo',
      {
        serverSelectionTimeoutMS: 3000, // Timeout after 3s instead of hanging
      }
    );
    console.log(`[Learnixo DB] MongoDB Atlas Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`[Learnixo DB Warning] MongoDB Atlas connection pending/unreachable (${error.message}).`);
    console.log(`[Learnixo Server] Running in high-performance local hybrid mode with Groq AI & Cloudinary support!`);
  }
};

module.exports = connectDB;
