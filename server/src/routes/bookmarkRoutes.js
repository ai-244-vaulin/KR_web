import { Router } from "express";
import { BookmarkController } from "../controllers/index.js";
import { checkAuth } from "../utils/index.js";

const router = Router();

router.get("/", checkAuth, BookmarkController.getBookmarks);
router.post("/", checkAuth, BookmarkController.addBookmark);
router.delete("/:postId", checkAuth, BookmarkController.removeBookmark);

export default router;
