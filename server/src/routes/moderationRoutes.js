import { Router } from "express";
import { ModerationController } from "../controllers/index.js";
import { reasonValidation } from "../validation.js";
import { checkAuth, checkModerator, validationErrorHandler } from "../utils/index.js";

const router = Router();

router.get("/reports", checkAuth, checkModerator, ModerationController.getReports);
router.patch(
  "/comments/:id/hide",
  checkAuth,
  checkModerator,
  reasonValidation,
  validationErrorHandler,
  ModerationController.hideComment
);

export default router;
