import express from "express";
import cors from "cors";
import fs from "fs";

import { URL_TO_BACKEND_API, PORT, UPLOAD_FOLDER_NAME } from "./consts.js";
import { checkAuth } from "./utils/index.js";
import connectDB from "./db.js";
import setupSwagger from "./config/swagger.js";
import postRouter from "./routes/postRoutes.js";
import { upload } from "./middleware/uploads_files.js"
import authRouter from "./routes/authRouters.js";
import appLogger from "./logger.js";

connectDB();

export const app = express();

setupSwagger(app);

app.use(express.json());
app.use(cors());
if (!fs.existsSync(UPLOAD_FOLDER_NAME)) fs.mkdirSync(UPLOAD_FOLDER_NAME);
app.use(`/${UPLOAD_FOLDER_NAME}`, express.static(UPLOAD_FOLDER_NAME));


app.use("/auth", authRouter);
app.use("/posts", postRouter);

app.post("/upload", checkAuth, upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).send("No file uploaded.");
  }
  res.json({
    url: `/${UPLOAD_FOLDER_NAME}/${req.file.originalname}`,
  });
});


app.listen(PORT, (err) => {
  if (err) {
    appLogger.error(`Error starting server:\n ${err}`)
  } else {
    appLogger.info(`Server is OK at ${URL_TO_BACKEND_API}`)
    appLogger.info(`API documentation available at ${URL_TO_BACKEND_API}/api-docs`)
  }
});
