import React from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";

import { selectAuthData, selectIsAuth } from "../../redux/slices/authSlice";
import axios from "../../axios";

import TextField from "@mui/material/TextField";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Alert from "@mui/material/Alert";
import Typography from "@mui/material/Typography";

import styles from "./AddOrUpdatePost.module.scss";

const CATEGORIES = ["Frontend", "Backend", "Databases", "DevOps", "General"];

export const AddOrUpdatePost = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const isAuth = useSelector(selectIsAuth);
  const authData = useSelector(selectAuthData);

  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState("General");
  const [tags, setTags] = React.useState("");
  const [text, setText] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState("");
  const [forbidden, setForbidden] = React.useState(false);

  React.useEffect(() => {
    if (!isEditing || !isAuth) return;

    axios
      .get(`/posts/${id}`)
      .then((res) => {
        if (res.data.user?._id && authData?._id && res.data.user._id !== authData._id) {
          setForbidden(true);
          return;
        }
        setTitle(res.data.title || "");
        setCategory(res.data.category || "General");
        setTags((res.data.tags || []).join(" "));
        setText(res.data.text || "");
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Failed to load post");
      });
  }, [id, isEditing, isAuth, authData?._id]);

  if (!isAuth) {
    return (
      <Paper variant="outlined" className={styles.root}>
        <Alert severity="info" sx={{ mb: 2 }}>
          Please log in to write or edit posts.
        </Alert>
        <Button component={Link} to="/login" variant="contained">
          Log in
        </Button>
      </Paper>
    );
  }

  if (forbidden) {
    return (
      <Paper variant="outlined" className={styles.root}>
        <Alert severity="error" sx={{ mb: 2 }}>
          403 Forbidden: You can edit only your own posts.
        </Alert>
        <Button component={Link} to="/" variant="outlined">
          Back to Posts
        </Button>
      </Paper>
    );
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (title.trim().length < 3) {
      setError("Title must be at least 3 characters");
      return;
    }
    if (text.trim().length < 10) {
      setError("Post text must be at least 10 characters");
      return;
    }

    const body = {
      title: title.trim(),
      text: text.trim(),
      category,
      tags: tags.split(/[,\s]+/).filter((t) => t.trim() !== ""),
    };

    try {
      setSaving(true);
      const { data } = isEditing
        ? await axios.patch(`/posts/${id}`, body)
        : await axios.post("/posts", body);
      navigate(`/posts/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save post");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Paper variant="outlined" className={styles.root}>
      <Typography variant="h5" sx={{ fontWeight: 600 }}>
        {isEditing ? "Edit Post" : "Create New Post"}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      <form className={styles.form} onSubmit={onSubmit}>
        <TextField
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          fullWidth
          required
        />

        <TextField
          select
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          fullWidth
        >
          {CATEGORIES.map((cat) => (
            <MenuItem key={cat} value={cat}>
              {cat}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          label="Tags (space or comma separated, max 5)"
          placeholder="react express mongodb"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          fullWidth
        />

        <TextField
          label="Text"
          placeholder="Write your post..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          multiline
          minRows={8}
          fullWidth
          required
        />

        <div className={styles.buttons}>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? "Saving..." : isEditing ? "Save changes" : "Publish"}
          </Button>
          <Button component={Link} to={isEditing ? `/posts/${id}` : "/"} variant="outlined">
            Cancel
          </Button>
        </div>
      </form>
    </Paper>
  );
};
