import React from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";

import { selectAuthData, selectIsAuth, selectIsModerator } from "../redux/slices/authSlice";
import { Post } from "../components/Post";
import { AddComment } from "../components/AddComment";
import { CommentsBlock } from "../components/CommentsBlock";
import axios from "../axios";

import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Typography from "@mui/material/Typography";

export const FullPost = () => {
  const { id } = useParams();

  const isAuth = useSelector(selectIsAuth);
  const authData = useSelector(selectAuthData);
  const isMod = useSelector(selectIsModerator);

  const [post, setPost] = React.useState(null);
  const [postLoading, setPostLoading] = React.useState(true);
  const [postError, setPostError] = React.useState("");

  const [comments, setComments] = React.useState([]);
  const [commentsLoading, setCommentsLoading] = React.useState(true);
  const [showHidden, setShowHidden] = React.useState(false);

  const [actionBox, setActionBox] = React.useState(null); // { type: 'report' | 'hide', comment }
  const [reason, setReason] = React.useState("");
  const [actionMsg, setActionMsg] = React.useState({ type: "", text: "" });

  const loadComments = (includeHidden) => {
    setCommentsLoading(true);
    const url = includeHidden ? `/posts/${id}/comments?includeHidden=true` : `/posts/${id}/comments`;
    axios
      .get(url)
      .then((res) => {
        setComments(res.data.comments || []);
        setCommentsLoading(false);
      })
      .catch(() => setCommentsLoading(false));
  };

  React.useEffect(() => {
    setPostLoading(true);
    setPostError("");

    axios
      .get(`/posts/${id}`)
      .then((res) => {
        setPost(res.data);
        setPostLoading(false);

        axios
          .post(`/posts/${id}/view`)
          .then((v) => {
            if (v.data?.viewsCount !== undefined) {
              setPost((prev) => (prev ? { ...prev, viewsCount: v.data.viewsCount } : prev));
            }
          })
          .catch(() => {});
      })
      .catch((err) => {
        setPostError(err.response?.data?.message || "Post not found");
        setPostLoading(false);
      });
  }, [id]);

  React.useEffect(() => {
    loadComments(isMod && showHidden);
  }, [id, isMod, showHidden]);

  const handleActionSubmit = async (e) => {
    e.preventDefault();
    if (!actionBox) return;

    if (reason.trim().length < 5) {
      setActionMsg({ type: "error", text: "Reason must be at least 5 characters" });
      return;
    }

    try {
      if (actionBox.type === "report") {
        await axios.post(`/comments/${actionBox.comment._id}/report`, { reason: reason.trim() });
        setActionMsg({ type: "success", text: "Comment reported to moderators" });
      } else {
        await axios.patch(`/moderation/comments/${actionBox.comment._id}/hide`, {
          reason: reason.trim(),
        });
        setActionMsg({ type: "info", text: "Comment hidden" });
        setPost((prev) =>
          prev ? { ...prev, amountOfComments: Math.max(0, (prev.amountOfComments || 1) - 1) } : prev
        );
        loadComments(isMod && showHidden);
      }
      setActionBox(null);
      setReason("");
    } catch (err) {
      setActionMsg({ type: "error", text: err.response?.data?.message || "Action failed" });
    }
  };

  if (postLoading) {
    return <Post isLoading />;
  }

  if (postError || !post) {
    return (
      <div>
        <Alert severity="error" sx={{ mb: 2 }}>
          {postError || "Post not found"}
        </Alert>
        <Button component={Link} to="/" variant="outlined">
          Back to Posts
        </Button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      <Button component={Link} to="/" size="small" sx={{ mb: 2 }}>
        Back to posts
      </Button>

      <Post
        id={post._id}
        title={post.title}
        text={post.text}
        category={post.category}
        user={{ fullName: post.user?.username, role: post.user?.role }}
        createdAt={post.createdAt}
        viewsCount={post.viewsCount}
        commentsCount={post.amountOfComments}
        tags={post.tags || []}
        isEditable={Boolean(authData?._id && post.user?._id === authData._id)}
        isFullPost
      />

      {actionMsg.text && (
        <Alert
          severity={actionMsg.type || "info"}
          sx={{ mb: 2 }}
          onClose={() => setActionMsg({ type: "", text: "" })}
        >
          {actionMsg.text}
        </Alert>
      )}

      {actionBox && (
        <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
          <form onSubmit={handleActionSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Typography variant="subtitle2">
              {actionBox.type === "report" ? "Report comment" : "Hide comment (Moderator)"}
            </Typography>
            <TextField
              size="small"
              label="Reason (min 5 chars)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              fullWidth
              autoFocus
            />
            <div style={{ display: "flex", gap: 8 }}>
              <Button type="submit" variant="contained" color="warning" size="small">
                Confirm
              </Button>
              <Button size="small" onClick={() => setActionBox(null)}>
                Cancel
              </Button>
            </div>
          </form>
        </Paper>
      )}

      <CommentsBlock
        title={`Comments (${post.amountOfComments || 0})`}
        headerAction={
          isMod ? (
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={showHidden}
                  onChange={(e) => setShowHidden(e.target.checked)}
                />
              }
              label="Show hidden"
            />
          ) : null
        }
        items={comments}
        isLoading={commentsLoading}
        canReport={isAuth}
        isModerator={isMod}
        onReport={(comment) => {
          setActionBox({ type: "report", comment });
          setReason("");
        }}
        onHide={(comment) => {
          setActionBox({ type: "hide", comment });
          setReason("");
        }}
      >
        {isAuth ? (
          <AddComment
            postID={id}
            onCommentAdded={(newComment) => {
              setComments((prev) => [newComment, ...prev]);
              setPost((prev) =>
                prev ? { ...prev, amountOfComments: (prev.amountOfComments || 0) + 1 } : prev
              );
            }}
          />
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            <Link to="/login">Log in</Link> to leave a comment.
          </Typography>
        )}
      </CommentsBlock>
    </div>
  );
};
