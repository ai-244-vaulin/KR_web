import { Router } from "express";
import { PostController, CommentController } from "../controllers/index.js";
import { postValidation, commentValidation } from "../validation.js";
import { checkAuth, optionalAuth, validationErrorHandler } from "../utils/index.js";

const router = Router();

router.get("/", PostController.getAll);
router.post("/", checkAuth, postValidation, validationErrorHandler, PostController.create);

router.get("/tags", PostController.getLastTags);

router.get("/:id", PostController.getOne);
router.post("/:id/view", optionalAuth, PostController.addView);
router.patch("/:id", checkAuth, postValidation, validationErrorHandler, PostController.update);
router.delete("/:id", checkAuth, PostController.remove);

router.get("/:id/comments", optionalAuth, CommentController.getPostComments);
router.post(
  "/:id/comments",
  checkAuth,
  commentValidation,
  validationErrorHandler,
  CommentController.createComment
);

export default router;
