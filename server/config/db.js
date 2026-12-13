import mongoose from "mongoose";

// Connects our Express server to MongoDB Atlas using the URI stored in .env
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    // Exit with code 1 (failure) so the server doesn't keep running without a database
    process.exit(1);
  }
};

export default connectDB;