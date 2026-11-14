import React from "react";
import qs from "qs";
import { useSelector, useDispatch } from "react-redux";
import axios from "../axios";
import { useNavigate } from "react-router-dom";

import {
  fetchPosts,
  StatusLoading,
  selectPost,
  fetchTags,
} from "../redux/slices/postSlice";
import { selectAuthData } from "../redux/slices/authSlice";
import { Post } from "../components/Post";
import { TagsBlock } from "../components/TagsBlock";
import { CommentsBlock } from "../components/CommentsBlock";

import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Grid from "@mui/material/Grid";

import default_avatar from "../assets/images/default_avatar.png";

const postCategoriesSet = {
  "new": { number: 0, value: "new" },
  "popular": { number: 1, value: "popular" },
};

export const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const authData = useSelector(selectAuthData);

  const { posts, postsStatusLoading, tags, tagsStatusLoading } =
    useSelector(selectPost);

  const arePostsLoading = () => {
    if (postsStatusLoading == StatusLoading.LOADING) {
      return true;
    }
    return false;
  }

  const areTagsLoading = () => {
    if (tagsStatusLoading == StatusLoading.LOADING) {
      return true;
    }
    return false;
  }

  const [lastComments, setLastComments] = React.useState({});
  const [isLastCommentsLoading, setLastCommentsLoading] = React.useState(true);

  const [currentPostCategoryName, setCurrentPostCategoryName] = React.useState(postCategoriesSet["new"]);

  const [sortTag, setSortTag] = React.useState("none");

  function setAndUpdateUrlParams() {
    let queries = {};

    queries.category = currentPostCategoryName.value;
    queries.tag = sortTag;

    const queryString = qs.stringify(queries);

    navigate(`?${queryString}`);
  }

  function fetchLastCommentsFromBackend() {
    axios.get("/posts/last-comments").then((res) => {
      setLastComments(res.data);
      setLastCommentsLoading(false);
    }).catch((_) => {
      console.error("Something went wrong in loading last comments :(")
    });
  }

  React.useEffect(() => {
    setAndUpdateUrlParams()
  }, [currentPostCategoryName, sortTag])

  React.useEffect(() => {
    dispatch(fetchPosts({
      category: currentPostCategoryName.value,
      tag: sortTag,
    }));
  }, [currentPostCategoryName, sortTag]);

  React.useEffect(() => {
    dispatch(fetchTags());
  }, [])

  React.useEffect(() => {
    fetchLastCommentsFromBackend();
  }, []);

  const onClickCategory = (categoryName) => {
    setCurrentPostCategoryName(postCategoriesSet[categoryName]);
  }

  const onClickSortTag = (tagName) => {
    setSortTag(tagName);
  }

  const RenderPosts = () => {
    if (posts.length == 0) {
      return (
        <>
          <div>No posts in DB :(</div>
          <div>Please write some post to fill the DB!</div>
        </>
      )
    }

    return posts.map((obj) => (
      <Post
        key={obj._id}
        id={obj._id}
        title={obj.title}
        imageUrl={obj.imageUrl}
        user={{
          avatarUrl: obj.user?.profilePicture || default_avatar,
          fullName: obj.user?.username || "Deleted User",
          userId: obj.user?._id || "null",
        }}
        createdAt={obj.createdAt}
        viewsCount={obj.viewsCount}
        commentsCount={obj.amountOfComments}
        tags={obj.tags.length == 0 ? ["No tags"] : obj.tags}
        isEditable={obj.user?._id == authData?._id ? true : false}
        isLoading={false}
        onClickSortTag={onClickSortTag}
      />
    ));
  }

  const RenderPostsSkeleton = () => {
    return [...Array(5)].map((_, index) => (
      <Post key={index} isLoading={true} />
    ));
  }

  return (
    <>
      <Tabs
        style={{ marginBottom: 15 }}
        value={currentPostCategoryName.number}
        aria-label="basic tabs example"
      >
        <Tab onClick={() => onClickCategory("new")} label="Новые" />
        <Tab onClick={() => onClickCategory("popular")} label="Популярные" />
      </Tabs>
      <Grid container spacing={4}>
        <Grid xs={8} item>
          {arePostsLoading() ? <RenderPostsSkeleton /> : <RenderPosts />}
        </Grid>
        <Grid xs={4} item>
          <TagsBlock items={tags} isLoading={areTagsLoading()} onClickSortTag={onClickSortTag} />
          <CommentsBlock
            items={isLastCommentsLoading || lastComments.lastTwoRecords.map((obj) => {
              return {
                user: {
                  fullName: obj.user?.username || "Deleted User",
                  avatarUrl: obj.user?.profilePicture || default_avatar,
                },
                text: obj.text,
              }
            })}
            isLoading={isLastCommentsLoading}
          />
        </Grid>
      </Grid>
    </>
  );
};
