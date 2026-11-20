import mongoose from "mongoose";
import CommentModel from "../models/Comment.js";
import PostModel from "../models/Post.js";
import ReportModel from "../models/Report.js";
import appLogger from "../logger.js";

export const getReports = async (req, res) => {
  try {
    const status = req.query.status || "open";
    const filter = ["open", "resolved"].includes(status) ? { status } : {};

    const reports = await ReportModel.find(filter)
      .sort({ createdAt: -1 })
      .populate({
        path: "comment",
        populate: { path: "user", select: "_id username role" },
      })
      .populate("post", "_id title")
      .populate("reporter", "_id username");

    res.json({ reports });
  } catch (err) {
    appLogger.error(`Error getting reports: ${err.message}`);
    res.status(500).json({ message: "Failed to load reports" });
  }
};

export const hideComment = async (req, res) => {
  try {
    const commentId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ message: "Invalid comment id" });
    }

    const comment = await CommentModel.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const wasVisible = !comment.isHidden;
    comment.isHidden = true;
    comment.moderationReason = req.body.reason;
    comment.moderatedBy = req.userId;
    await comment.save();

    if (wasVisible) {
      await PostModel.updateOne(
        { _id: comment.post, amountOfComments: { $gt: 0 } },
        { $inc: { amountOfComments: -1 } }
      );
    }

    await ReportModel.updateMany(
      { comment: comment._id, status: "open" },
      { status: "resolved", resolvedBy: req.userId }
    );

    res.json({ comment });
  } catch (err) {
    appLogger.error(`Error hiding comment: ${err.message}`);
    res.status(500).json({ message: "Failed to hide comment" });
  }
};
