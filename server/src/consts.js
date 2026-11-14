import dotenv from 'dotenv';

// Those are environment variables for the localdevelopment environment
dotenv.config({ path: '.env.local', quiet: false });
dotenv.config({ path: '.env.db', quiet: false });

const MONGODB_URL = `mongodb://${process.env.MONGO_INITDB_ROOT_USERNAME}:${process.env.MONGO_INITDB_ROOT_PASSWORD}@${process.env.MONGO_DB_HOST}:${process.env.MONGO_DB_PORT}`;
const JWT_SECRET = process.env.JWT_SALT_SECRET;
const PORT = process.env.SERVER_PORT;
const URL_TO_BACKEND_API = `http://${process.env.SERVER_HOST}:${PORT}`;
const UPLOAD_FOLDER_NAME = "uploads";

export { MONGODB_URL, JWT_SECRET, PORT, URL_TO_BACKEND_API, UPLOAD_FOLDER_NAME };
