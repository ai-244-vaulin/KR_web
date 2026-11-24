import React from "react";
import clsx from "clsx";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { UserInfo } from "../UserInfo";
import { PostSkeleton } from "./Skeleton";
import { deleteOnePost } from "../../redux/slices/postSlice";
import { selectIsAuth } from "../../redux/slices/authSlice";
import {
  addBookmark,
  removeBookmark,
  selectBookmarks,
} from "../../redux/slices/bookmarkSlice";

import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import CommentIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import EditIcon from "@mui/icons-material/EditOutlined";
import EyeIcon from "@mui/icons-material/RemoveRedEyeOutlined";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";

import styles from "./Post.module.scss";

export const Post = ({
  id,
  title,
  text,
  category = "General",
  createdAt,
  user,
  viewsCount = 0,
  commentsCount = 0,
  tags = [],
  isFullPost = false,
  isLoading = false,
  isEditable = false,
  onClickSortTag,
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isAuth = useSelector(selectIsAuth);
  const bookmarks = useSelector(selectBookmarks);
  const isSaved = bookmarks.some((b) => (b.post?._id || b.post) === id);

  if (isLoading) {
    return <PostSkeleton />;
  }

  const onClickRemove = async () => {
    if (window.confirm("Delete this post?")) {
      await dispatch(deleteOnePost({ id }));
      if (isFullPost) {
        navigate("/");
      }
    }
  };

  const onClickBookmark = () => {
    if (isSaved) {
      dispatch(removeBookmark(id));
    } else {
      dispatch(addBookmark(id));
    }
  };

  return (
    <article className={styles.root}>
      <div className={styles.topRow}>
        <Chip label={category} size="small" color="primary" variant="outlined" />

        <div className={styles.actions}>
          {isAuth && (
            <IconButton
              size="small"
              color={isSaved ? "primary" : "default"}
              onClick={onClickBookmark}
              title={isSaved ? "Remove from Saved" : "Save post"}
              aria-label={isSaved ? "Remove from Saved" : "Save post"}
            >
              {isSaved ? <BookmarkIcon fontSize="small" /> : <BookmarkBorderIcon fontSize="small" />}
            </IconButton>
          )}
          {isEditable && (
            <>
              <IconButton
                component={Link}
                to={`/posts/${id}/edit`}
                size="small"
                color="primary"
                title="Edit post"
                aria-label="Edit post"
              >
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                color="error"
                onClick={onClickRemove}
                title="Delete post"
                aria-label="Delete post"
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </>
          )}
        </div>
      </div>

      <h2 className={clsx(styles.title, isFullPost && styles.titleFull)}>
        {isFullPost ? title : <Link to={`/posts/${id}`}>{title}</Link>}
      </h2>

      {!isFullPost && text && <p className={styles.preview}>{text}</p>}
      {isFullPost && text && <div className={styles.fullText}>{text}</div>}

      {tags.length > 0 && (
        <div className={styles.tags}>
          {tags.map((name) => (
            <Chip
              key={name}
              label={`#${name}`}
              size="small"
              clickable
              onClick={() =>
                onClickSortTag ? onClickSortTag(name) : navigate(`/?tag=${encodeURIComponent(name)}`)
              }
            />
          ))}
        </div>
      )}

      <div className={styles.footer}>
        <UserInfo fullName={user?.fullName} role={user?.role} additionalText={createdAt} />
        <div className={styles.stats}>
          <span>
            <EyeIcon sx={{ fontSize: 16 }} /> {viewsCount}
          </span>
          <span>
            <CommentIcon sx={{ fontSize: 16 }} /> {commentsCount}
          </span>
        </div>
      </div>
    </article>
  );
};
