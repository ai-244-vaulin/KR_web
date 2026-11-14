import { Router } from "express";
import { CRUDController, CommentController } from "../controllers/index.js";
import { postCreateValidation, commentValidation } from "../validation.js";
import { checkAuth, validationErrorHandler } from "../utils/index.js";

const router = Router();

router.get("/", CRUDController.getAll); 

router.post(
  "/",
  checkAuth,
  postCreateValidation,
  validationErrorHandler,
  CRUDController.create
);

router.get("/tags", CRUDController.getLastTags);

router.get("/last-comments", CommentController.getLastTwoComments);

router.get("/:id", CRUDController.getOneAndUpdateView); 

router.delete("/:id", checkAuth, CRUDController.remove); 

router.patch(
  "/:id",
  checkAuth,
  postCreateValidation,
  validationErrorHandler,
  CRUDController.update
); 

router.get("/:id/comments", CommentController.getAllCommentsForCertainPost);

router.post("/:id/comments", checkAuth, commentValidation, validationErrorHandler, CommentController.createCommentForPost);

export default router;