import mongoose from "mongoose";

import appLogger from "./logger.js";
import { MONGODB_URL} from "./consts.js";

async function connectDB() {
    try {
        await mongoose.connect(MONGODB_URL);
        appLogger.info("MongoDB is up and okay");
    } catch (err) {
        appLogger.error(`Error in mongodb:\n${err}`);
    }
}

export default connectDB;