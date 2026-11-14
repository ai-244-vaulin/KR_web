import CommentModel from "../models/Comment.js";
import PostModel from "../models/Post.js";
import appLogger from "../logger.js";

export const getLastTwoComments = async (req, res) => {
    try {
        const lastTwoRecords = await CommentModel.find({})
            .sort({ _id: "desc" })
            .limit(2).populate("user", "-passwordHash");
        res.json({ lastTwoRecords, success: true });
    } catch (err) {
        appLogger.error(err);
        res.status(500).json({ message: "Error in getting last two comments", success: false })
    }
}

export const getAllCommentsForCertainPost = async (req, res) => {
    try {
        const postID = req.params.id;
        const comments = await CommentModel.find({ post: postID }).populate("user", "-passwordHash");

        res.json({ comments, success: true });
    } catch (err) {
        appLogger.error(err);
        res.status(500).json({ success: false, message: "Something went wrong in fetching comments" })
    }
}

export const createCommentForPost = async (req, res) => {
    try {
        const doc = CommentModel({
            user: req.body.user,
            post: req.body.post,
            text: req.body.text,
        });

        const comment = await doc.save();

        await PostModel.findByIdAndUpdate(req.body.post, { $inc: { amountOfComments: 1 } });

        res.json({ comment, success: true, message: "Comment has been created" })
    } catch (err) {
        appLogger.error(err);
        res.status(500).json({ success: false, message: "Something went wrong in creating comment" })
    }
}