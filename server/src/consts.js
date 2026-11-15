import dotenv from "dotenv";
import fs from "fs";

if (fs.existsSync(".env")) {
  dotenv.config({ path: ".env", quiet: true });
} else if (fs.existsSync(".env.local")) {
  dotenv.config({ path: ".env.local", quiet: true });
}

const MONGO_USER = process.env.MONGO_INITDB_ROOT_USERNAME || "admin";
const MONGO_PASS = process.env.MONGO_INITDB_ROOT_PASSWORD || "admin123";
const MONGO_HOST = process.env.MONGO_DB_HOST || "localhost";
const MONGO_PORT = process.env.MONGO_DB_PORT || "27017";
const MONGO_DB_NAME = process.env.MONGO_DB_NAME || "devblog";

export const MONGODB_URL =
  process.env.MONGODB_URI ||
  `mongodb://${MONGO_USER}:${MONGO_PASS}@${MONGO_HOST}:${MONGO_PORT}/${MONGO_DB_NAME}?authSource=admin`;

export const JWT_SECRET = process.env.JWT_SECRET || process.env.JWT_SALT_SECRET || "secret123";
export const PORT = process.env.SERVER_PORT || 4440;
export const SERVER_HOST = process.env.SERVER_HOST || "localhost";
export const URL_TO_BACKEND_API = `http://${SERVER_HOST}:${PORT}`;

export const CATEGORIES = ["Frontend", "Backend", "Databases", "DevOps", "General"];
export const VIEW_COOLDOWN_MS = 10 * 60 * 1000;
