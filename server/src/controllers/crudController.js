import PostModel from "../models/Post.js";
import appLogger from "../logger.js";
import CommentModel from "../models/Comment.js"

export const getAll = async (req, res) => {
  try {
    const quieres = req.query;

    let sortOptions = {};
    let filterOptions = {};

    if (quieres?.category && quieres?.category == "new") {
      sortOptions["createdAt"] = "desc";
    } else if (quieres?.category && quieres?.category == "popular") {
      sortOptions["viewsCount"] = "desc";
    }

    if (quieres?.tag && quieres?.tag != "none") {
      filterOptions["tags"] = String(quieres.tag);
    }

    const posts = await PostModel.find(filterOptions).sort(sortOptions).populate("user", "-passwordHash");

    res.json(posts);
  } catch (err) {
    appLogger.error(`Error fetching all posts:\n ${err}`);
    res.status(500).json({ message: "Failed to fetch posts" });
  }
};

export const getOneAndUpdateView = async (req, res) => {
  try {
    const postId = req.params.id.trim();

    const doc = await PostModel.findOneAndUpdate(
      {
        _id: postId,
      },
      {
        $inc: { viewsCount: 1 },
      },
      {
        returnDocument: "after",
      }
    ).populate("user", "-passwordHash");

    res.json(doc);
  } catch (err) {
    appLogger.error(`Error fetching one post or/and update posts:\n${err}`);
    res.status(500).json({ message: "Failed to fetch posts" });
  }
};

export const remove = async (req, res) => {
  try {
    const postId = req.params.id;

    const comments = await CommentModel.find({ post: postId });
    const commentIds = comments.map(comment => comment._id);

    if (commentIds.length > 0) {
      // Remove all comments from this post (check issue #8 for details)
      await CommentModel.deleteMany({ _id: { $in: commentIds } });
    }

    const removePost = await PostModel.findOneAndDelete({ _id: postId });

    if (!removePost) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    res.json({ success: true });
  } catch (err) {
    appLogger.error(`Error deleting posts:\n${err}`);
    res.status(500).json({ message: "Failed to delete post" });
  }
};

export const create = async (req, res) => {
  try {
    const doc = new PostModel({
      title: req.body.title,
      text: req.body.text,
      imageUrl: req.body.imageUrl,
      tags: req.body.tags || [],
      user: req.userId,
    });

    const post = await doc.save();

    res.json(post);
  } catch (err) {
    appLogger.error(`Error creating post:\n${err}`);
    res.status(500).json({ message: "Failed to create post" });
  }
};

export const update = async (req, res) => {
  try {
    const postId = req.params.id;

    await PostModel.updateOne(
      {
        _id: postId,
      },
      {
        title: req.body.title,
        text: req.body.text,
        imageUrl: req.body.imageUrl,
        tags: req.body.tags,
        user: req.userId,
      }
    );

    res.json({ _id: postId, success: true });
  } catch (err) {
    appLogger.error(`Error updateing post:\n${err}`);
    res.json({ message: "Error in updating post" });
  }
};

export const getLastTags = async (req, res) => {
  try {
    const LAST_5_TAGS = 5;
    const posts = await PostModel
      .find()
      .sort({ createdAt: -1 })
      .limit(LAST_5_TAGS)
      .exec();
    
    const last_tags = posts
      .map((post) => post.tags)
      .flat()
      .filter((item, index, self) => {
        // Remove duplicated tags
        return self.indexOf(item) === index;
      })
      .slice(0, LAST_5_TAGS);

    res.json(last_tags);
  } catch (err) {
    appLogger.error(`Error fetching tags:\n${err}`);
    res.json({ message: "Error in getting last tags" });
  }
};