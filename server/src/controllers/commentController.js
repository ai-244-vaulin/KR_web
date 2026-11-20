import mongoose from "mongoose";
import CommentModel from "../models/Comment.js";
import PostModel from "../models/Post.js";
import ReportModel from "../models/Report.js";
import appLogger from "../logger.js";

export const getPostComments = async (req, res) => {
  try {
    const postId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post id" });
    }

    const filter = { post: postId };
    if (!(req.userRole === "moderator" && req.query.includeHidden === "true")) {
      filter.isHidden = false;
    }

    const comments = await CommentModel.find(filter)
      .sort({ createdAt: -1 })
      .populate("user", "_id username role");

    res.json({ comments });
  } catch (err) {
    appLogger.error(`Error fetching post comments: ${err.message}`);
    res.status(500).json({ message: "Failed to fetch comments" });
  }
};

export const createComment = async (req, res) => {
  try {
    const postId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post id" });
    }

    const post = await PostModel.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const doc = new CommentModel({
      user: req.userId,
      post: postId,
      text: req.body.text,
    });

    const saved = await doc.save();
    await PostModel.findByIdAndUpdate(postId, { $inc: { amountOfComments: 1 } });

    const comment = await CommentModel.findById(saved._id).populate("user", "_id username role");
    res.status(201).json({ comment });
  } catch (err) {
    appLogger.error(`Error creating comment: ${err.message}`);
    res.status(500).json({ message: "Failed to create comment" });
  }
};

export const reportComment = async (req, res) => {
  try {
    const commentId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ message: "Invalid comment id" });
    }

    const comment = await CommentModel.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }
    if (comment.isHidden) {
      return res.status(400).json({ message: "Comment is already hidden" });
    }

    const report = await ReportModel.create({
      comment: comment._id,
      post: comment.post,
      reporter: req.userId,
      reason: req.body.reason,
    });

    res.status(201).json({ report });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "You already reported this comment" });
    }
    appLogger.error(`Error reporting comment: ${err.message}`);
    res.status(500).json({ message: "Failed to submit report" });
  }
};
