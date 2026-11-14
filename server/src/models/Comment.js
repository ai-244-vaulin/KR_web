import mongoose from "mongoose";

const CommentScheme = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      require: true,
    },
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      require: true,
    },
    text: {
      type: String,
      require: true
    }
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Comment", CommentScheme);
