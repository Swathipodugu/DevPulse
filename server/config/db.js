
import mongoose from "mongoose";

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing. Check server/.env");
  }

  try {
    const conn = await mongoose.connect(
      process.env.MONGODB_URI,
      {
        dbName: "devpulse"
      }
    );

    console.log(`MongoDB Connected: ${conn.connection.name}`);

  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    throw error;
  }
};

export default connectDB;
