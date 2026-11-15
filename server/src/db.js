import mongoose from "mongoose";

import appLogger from "./logger.js";
import { MONGODB_URL } from "./consts.js";

export async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URL, {
      serverSelectionTimeoutMS: 5000,
    });
    appLogger.info("MongoDB connected successfully");
    return true;
  } catch (err) {
    appLogger.error(`MongoDB connection error: ${err.message}`);
    return false;
  }
}

export default connectDB;
