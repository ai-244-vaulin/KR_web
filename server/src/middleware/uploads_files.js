import multer from "multer";
import fs from "fs";
import { UPLOAD_FOLDER_NAME } from "../consts.js";

if (!fs.existsSync(UPLOAD_FOLDER_NAME)) {
    fs.mkdirSync(UPLOAD_FOLDER_NAME);
}

const storage = multer.diskStorage({
    destination: (_, __, cb) => {
        cb(null, UPLOAD_FOLDER_NAME);
    },
    filename: (_, file, cb) => {
        cb(null, file.originalname);
    },
});

export const upload = multer({ storage });