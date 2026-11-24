import React from "react";
import axios from "../../axios";

import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Typography from "@mui/material/Typography";

import styles from "./AddComment.module.scss";

export const AddComment = ({ postID, onCommentAdded }) => {
  const [text, setText] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!text.trim()) {
      setError("Comment cannot be empty");
      return;
    }
    if (text.length > 1000) {
      setError("Comment is too long (max 1000 characters)");
      return;
    }

    try {
      setLoading(true);
      const { data } = await axios.post(`/posts/${postID}/comments`, { text: text.trim() });
      setText("");
      if (onCommentAdded && data.comment) {
        onCommentAdded(data.comment);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post comment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className={styles.root} onSubmit={handleSubmit}>
      {error && <Alert severity="error">{error}</Alert>}
      <TextField
        label="Write a comment"
        variant="outlined"
        value={text}
        onChange={(e) => setText(e.target.value)}
        minRows={2}
        maxRows={6}
        multiline
        fullWidth
        disabled={loading}
      />
      <div className={styles.row}>
        <Typography variant="caption" color={text.length > 1000 ? "error" : "text.secondary"}>
          {text.length} / 1000
        </Typography>
        <Button type="submit" variant="contained" disabled={loading || !text.trim()}>
          {loading ? "Sending..." : "Send"}
        </Button>
      </div>
    </form>
  );
};
