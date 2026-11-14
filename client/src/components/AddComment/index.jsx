import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import axios from "../../axios";
import { selectAuthData, selectIsAuth } from "../../redux/slices/authSlice";

import TextField from "@mui/material/TextField";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";

import styles from "./AddComment.module.scss";

import default_avatar from "../../assets/images/default_avatar.png";

export const AddComment = ({ postID }) => {
  const navigate = useNavigate();

  const [commentContent, setCommentContent] = React.useState("");

  const me = useSelector(selectAuthData);

  const onSubmit = () => {
    const body = {
      user: me?._id,
      post: postID,
      text: commentContent,
    };

    axios.post(`http://localhost:4440/posts/${postID}/comments`, body).then((_) => {
      setCommentContent("");
      navigate(0);
    }).catch((_) => {
      alert("Something went wrong while comments was posted")
    });
  }

  const handleInputTyping = (event) => {
    setCommentContent(event.target.value);
  }

  return (
    <>
      <div className={styles.root}>
        <Avatar
          classes={{ root: styles.avatar }}
          src={me?.profilePicture || default_avatar}
        />
        <div className={styles.form}>
          <div>{me?.username}</div>
          <TextField
            label="Написать комментарий"
            variant="outlined"
            value={commentContent}
            onChange={handleInputTyping}
            maxRows={10}
            multiline
            fullWidth
          />
          <Button type="submit" onClick={onSubmit} variant="contained">Отправить</Button>
        </div>
      </div>
    </>
  );
};
