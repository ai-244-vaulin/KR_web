import React from "react";
import { useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { useSelector } from "react-redux";

import { selectIsAuth } from "../redux/slices/authSlice";
import { Post } from "../components/Post";
import { AddComment } from "../components/AddComment";
import { CommentsBlock } from "../components/CommentsBlock";

import axios from "../axios";

import default_avatar from "../assets/images/default_avatar.png";

export const FullPost = () => {
  const [currentPost, setCurrentPost] = React.useState({});
  const [isPostLoading, setPostLoadingStatus] = React.useState(true);

  const [comments, setComments] = React.useState({});
  const [isCommentsLoading, setCommentsLoading] = React.useState(true);

  const { id } = useParams();

  const isAuth = useSelector(selectIsAuth);

  React.useEffect(() => {
    axios
      .get(`/posts/${id}`)
      .then((res) => {
        setCurrentPost(res.data);
        setPostLoadingStatus(false);
      })
      .catch((err) => {
        console.log(err);
        alert("Error in loading this post");
      });

    axios
      .get(`/posts/${id}/comments`).then((res) => {
        setComments(res.data);
        setCommentsLoading(false);
      })
      .catch((err) => {
        console.warn(err);
        alert("Error in loading comments in post")
      });
  }, []);

  if (isPostLoading || isCommentsLoading) {
    return <Post isLoading={true} isFullPost={true} />;
  }

  return (
    <>
      <Post
        id={id}
        title={currentPost.title}
        imageUrl={currentPost.imageUrl}
        user={{
          avatarUrl: currentPost.user?.profilePicture || default_avatar,
          fullName: currentPost.user?.username || "Deleted User",
        }}
        createdAt={currentPost.createdAt}
        viewsCount={currentPost.viewsCount}
        commentsCount={currentPost.amountOfComments}
        tags={currentPost.tags}
        isFullPost={true}
      >
        <ReactMarkdown children={currentPost.text} />
      </Post>
      <CommentsBlock
        items={isCommentsLoading || comments.comments.map((obj) => {
          return {
            user: {
              fullName: obj.user?.username || "Deleted User",
              avatarUrl: obj.user?.profilePicture || default_avatar,
            },
            text: obj.text,
          }
        })}
        isLoading={isCommentsLoading}
      >
        {isAuth && <AddComment postID={id} />}
      </CommentsBlock>
    </>
  );
};
