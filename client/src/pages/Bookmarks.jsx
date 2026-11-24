import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import { selectIsAuth } from "../redux/slices/authSlice";
import {
  fetchBookmarks,
  selectBookmarks,
  selectBookmarksLoading,
} from "../redux/slices/bookmarkSlice";
import { Post } from "../components/Post";

import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";

export const Bookmarks = () => {
  const dispatch = useDispatch();
  const isAuth = useSelector(selectIsAuth);
  const items = useSelector(selectBookmarks);
  const loading = useSelector(selectBookmarksLoading);

  React.useEffect(() => {
    if (isAuth) {
      dispatch(fetchBookmarks());
    }
  }, [dispatch, isAuth]);

  if (!isAuth) {
    return (
      <Paper variant="outlined" sx={{ p: 3, maxWidth: 600, mx: "auto" }}>
        <Alert severity="info" sx={{ mb: 2 }}>
          Log in to see your saved posts.
        </Alert>
        <Button component={Link} to="/login" variant="contained">
          Log in
        </Button>
      </Paper>
    );
  }

  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
        Saved Posts ({items.length})
      </Typography>

      {loading ? (
        <Post isLoading />
      ) : items.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            You have no saved posts yet.
          </Typography>
          <Button component={Link} to="/" variant="contained">
            Browse Posts
          </Button>
        </Paper>
      ) : (
        items.map((b) =>
          b.post ? (
            <Post
              key={b._id}
              id={b.post._id}
              title={b.post.title}
              text={b.post.text}
              category={b.post.category}
              user={{ fullName: b.post.user?.username, role: b.post.user?.role }}
              createdAt={b.post.createdAt}
              viewsCount={b.post.viewsCount}
              commentsCount={b.post.amountOfComments}
              tags={b.post.tags || []}
            />
          ) : null
        )
      )}
    </div>
  );
};
