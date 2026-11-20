import mongoose from "mongoose";
import PostModel from "../models/Post.js";
import CommentModel from "../models/Comment.js";
import BookmarkModel from "../models/Bookmark.js";
import ReportModel from "../models/Report.js";
import appLogger from "../logger.js";
import { CATEGORIES, VIEW_COOLDOWN_MS } from "../consts.js";
import { cleanTags, escapeSearch, canCountView } from "../utils/postHelpers.js";

const recentViews = new Map();

export const getAll = async (req, res) => {
  try {
    const { sort, category, tag, search } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 6));

    const filter = {};
    if (category && category !== "all" && CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (tag && tag !== "none") {
      filter.tags = String(tag).toLowerCase();
    }
    if (search && search.trim()) {
      const regex = new RegExp(escapeSearch(search.trim()), "i");
      filter.$or = [{ title: regex }, { text: regex }, { tags: regex }];
    }

    const sortOptions = sort === "popular" ? { viewsCount: -1 } : { createdAt: -1 };

    const total = await PostModel.countDocuments(filter);
    const items = await PostModel.find(filter)
      .sort(sortOptions)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "_id username role");

    res.json({
      items,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    appLogger.error(`Error fetching posts: ${err.message}`);
    res.status(500).json({ message: "Failed to fetch posts" });
  }
};

export const getOne = async (req, res) => {
  try {
    const postId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post id" });
    }

    const post = await PostModel.findById(postId).populate("user", "_id username role");
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.json(post);
  } catch (err) {
    appLogger.error(`Error fetching post: ${err.message}`);
    res.status(500).json({ message: "Failed to fetch post" });
  }
};

export const addView = async (req, res) => {
  try {
    const postId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post id" });
    }

    const viewerKey = req.userId ? `user:${req.userId}` : `ip:${req.ip}`;
    const counted = canCountView(recentViews, postId, viewerKey, Date.now(), VIEW_COOLDOWN_MS);

    let post;
    if (counted) {
      post = await PostModel.findByIdAndUpdate(
        postId,
        { $inc: { viewsCount: 1 } },
        { returnDocument: "after" }
      ).select("viewsCount");
    } else {
      post = await PostModel.findById(postId).select("viewsCount");
    }

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.json({ viewsCount: post.viewsCount, counted });
  } catch (err) {
    appLogger.error(`Error updating views: ${err.message}`);
    res.status(500).json({ message: "Failed to update views" });
  }
};

export const create = async (req, res) => {
  try {
    const doc = new PostModel({
      title: req.body.title,
      text: req.body.text,
      category: CATEGORIES.includes(req.body.category) ? req.body.category : "General",
      tags: cleanTags(req.body.tags),
      user: req.userId,
    });

    const saved = await doc.save();
    const post = await PostModel.findById(saved._id).populate("user", "_id username role");
    res.status(201).json(post);
  } catch (err) {
    appLogger.error(`Error creating post: ${err.message}`);
    res.status(500).json({ message: "Failed to create post" });
  }
};

export const update = async (req, res) => {
  try {
    const postId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post id" });
    }

    const post = await PostModel.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (String(post.user) !== req.userId) {
      return res.status(403).json({ message: "You can edit only your own posts" });
    }

    post.title = req.body.title;
    post.text = req.body.text;
    if (req.body.category && CATEGORIES.includes(req.body.category)) {
      post.category = req.body.category;
    }
    if (req.body.tags !== undefined) {
      post.tags = cleanTags(req.body.tags);
    }

    await post.save();
    const updated = await PostModel.findById(postId).populate("user", "_id username role");
    res.json(updated);
  } catch (err) {
    appLogger.error(`Error updating post: ${err.message}`);
    res.status(500).json({ message: "Failed to update post" });
  }
};

export const remove = async (req, res) => {
  try {
    const postId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post id" });
    }

    const post = await PostModel.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (String(post.user) !== req.userId) {
      return res.status(403).json({ message: "You can delete only your own posts" });
    }

    const comments = await CommentModel.find({ post: postId }).select("_id");
    const commentIds = comments.map((c) => c._id);

    if (commentIds.length > 0) {
      await ReportModel.deleteMany({ comment: { $in: commentIds } });
    }
    await CommentModel.deleteMany({ post: postId });
    await BookmarkModel.deleteMany({ post: postId });
    await PostModel.deleteOne({ _id: postId });

    res.json({ success: true });
  } catch (err) {
    appLogger.error(`Error deleting post: ${err.message}`);
    res.status(500).json({ message: "Failed to delete post" });
  }
};

export const getLastTags = async (_req, res) => {
  try {
    const posts = await PostModel.find().sort({ createdAt: -1 }).limit(20);
    const allTags = posts.map((p) => p.tags).flat();
    const uniqueTags = allTags.filter((tag, idx) => allTags.indexOf(tag) === idx).slice(0, 8);
    res.json(uniqueTags);
  } catch (err) {
    appLogger.error(`Error fetching tags: ${err.message}`);
    res.status(500).json({ message: "Failed to fetch tags" });
  }
};
