import mongoose from "mongoose";
import BookmarkModel from "../models/Bookmark.js";
import PostModel from "../models/Post.js";
import appLogger from "../logger.js";

export const getBookmarks = async (req, res) => {
  try {
    const list = await BookmarkModel.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .populate({
        path: "post",
        populate: { path: "user", select: "_id username role" },
      });

    const items = list.filter((b) => b.post != null);
    res.json({ items });
  } catch (err) {
    appLogger.error(`Error fetching bookmarks: ${err.message}`);
    res.status(500).json({ message: "Failed to load saved posts" });
  }
};

export const addBookmark = async (req, res) => {
  try {
    const { postId } = req.body;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post id" });
    }

    const post = await PostModel.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const created = await BookmarkModel.create({
      user: req.userId,
      post: postId,
    });

    const bookmark = await BookmarkModel.findById(created._id).populate({
      path: "post",
      populate: { path: "user", select: "_id username role" },
    });

    res.status(201).json({ bookmark });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Post is already saved" });
    }
    appLogger.error(`Error saving bookmark: ${err.message}`);
    res.status(500).json({ message: "Failed to save post" });
  }
};

export const removeBookmark = async (req, res) => {
  try {
    const postId = req.params.postId;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post id" });
    }

    const deleted = await BookmarkModel.findOneAndDelete({
      user: req.userId,
      post: postId,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Bookmark not found" });
    }

    res.json({ success: true });
  } catch (err) {
    appLogger.error(`Error removing bookmark: ${err.message}`);
    res.status(500).json({ message: "Failed to remove saved post" });
  }
};
