import { Router } from "express";
import { CommentController } from "../controllers/index.js";
import { reasonValidation } from "../validation.js";
import { checkAuth, validationErrorHandler } from "../utils/index.js";

const router = Router();

router.post(
  "/:id/report",
  checkAuth,
  reasonValidation,
  validationErrorHandler,
  CommentController.reportComment
);

export default router;
