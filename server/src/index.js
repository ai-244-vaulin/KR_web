import express from "express";
import cors from "cors";

import { URL_TO_BACKEND_API, PORT } from "./consts.js";
import connectDB from "./db.js";
import setupSwagger from "./config/swagger.js";
import authRouter from "./routes/authRoutes.js";
import postRouter from "./routes/postRoutes.js";
import commentRouter from "./routes/commentRoutes.js";
import bookmarkRouter from "./routes/bookmarkRoutes.js";
import moderationRouter from "./routes/moderationRoutes.js";
import appLogger from "./logger.js";

connectDB();

export const app = express();

app.use(express.json());
app.use(cors());

setupSwagger(app);

app.use("/auth", authRouter);
app.use("/posts", postRouter);
app.use("/comments", commentRouter);
app.use("/bookmarks", bookmarkRouter);
app.use("/moderation", moderationRouter);

app.listen(PORT, (err) => {
  if (err) {
    appLogger.error(`Error starting server: ${err}`);
  } else {
    appLogger.info(`Server is running at ${URL_TO_BACKEND_API}`);
    appLogger.info(`API docs at ${URL_TO_BACKEND_API}/api-docs`);
  }
});
