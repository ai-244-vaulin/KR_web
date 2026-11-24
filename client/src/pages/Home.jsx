import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { useSearchParams } from "react-router-dom";

import { fetchPosts, StatusLoading, selectPost, fetchTags } from "../redux/slices/postSlice";
import { selectAuthData } from "../redux/slices/authSlice";
import { Post } from "../components/Post";
import { TagsBlock } from "../components/TagsBlock";

import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Grid from "@mui/material/Grid";
import Chip from "@mui/material/Chip";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Pagination from "@mui/material/Pagination";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";

const CATEGORIES = ["Frontend", "Backend", "Databases", "DevOps", "General"];

export const Home = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const authData = useSelector(selectAuthData);
  const { posts, totalPages, postsStatusLoading, postsError, tags, tagsStatusLoading } =
    useSelector(selectPost);

  const sort = searchParams.get("sort") === "popular" ? "popular" : "new";
  const category = searchParams.get("category") || "all";
  const tag = searchParams.get("tag") || "none";
  const search = searchParams.get("search") || "";
  const page = parseInt(searchParams.get("page") || "1", 10) || 1;

  const [searchText, setSearchText] = React.useState(search);

  const updateQuery = (changes) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([k, v]) => {
      if (!v || v === "all" || v === "none" || (k === "page" && v === 1)) {
        next.delete(k);
      } else {
        next.set(k, String(v));
      }
    });
    setSearchParams(next);
  };

  React.useEffect(() => {
    dispatch(fetchPosts({ sort, category, tag, search, page, limit: 6 }));
  }, [dispatch, sort, category, tag, search, page]);

  React.useEffect(() => {
    dispatch(fetchTags());
  }, [dispatch]);

  const onSearchSubmit = (e) => {
    e.preventDefault();
    updateQuery({ search: searchText.trim(), page: 1 });
  };

  const resetAll = () => {
    setSearchText("");
    setSearchParams({});
  };

  const hasFilters = category !== "all" || tag !== "none" || Boolean(search);

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <Tabs value={sort === "popular" ? 1 : 0}>
          <Tab label="Newest" onClick={() => updateQuery({ sort: "new", page: 1 })} />
          <Tab label="Popular" onClick={() => updateQuery({ sort: "popular", page: 1 })} />
        </Tabs>

        <form onSubmit={onSearchSubmit} style={{ display: "flex", gap: 8, flex: "1 1 240px", maxWidth: 380 }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Search posts..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            sx={{ bgcolor: "#fff" }}
          />
          <Button type="submit" variant="contained" size="small">
            Search
          </Button>
        </form>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        <Chip
          label="All"
          clickable
          color={category === "all" ? "primary" : "default"}
          onClick={() => updateQuery({ category: "all", page: 1 })}
        />
        {CATEGORIES.map((cat) => (
          <Chip
            key={cat}
            label={cat}
            clickable
            color={category === cat ? "primary" : "default"}
            variant={category === cat ? "filled" : "outlined"}
            onClick={() => updateQuery({ category: cat, page: 1 })}
            sx={{ bgcolor: category === cat ? undefined : "#fff" }}
          />
        ))}
        {hasFilters && (
          <Button size="small" color="secondary" onClick={resetAll}>
            Clear filters
          </Button>
        )}
      </div>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {postsStatusLoading === StatusLoading.ERROR ? (
            <Alert severity="error">{postsError || "Failed to load posts"}</Alert>
          ) : postsStatusLoading === StatusLoading.LOADING ? (
            [1, 2, 3].map((i) => <Post key={i} isLoading />)
          ) : posts.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
              <Typography variant="h6" gutterBottom>
                No posts found
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {hasFilters ? "Try changing your search or filters." : "No posts in the database yet."}
              </Typography>
              {hasFilters && (
                <Button variant="outlined" onClick={resetAll}>
                  Reset filters
                </Button>
              )}
            </Paper>
          ) : (
            <>
              {posts.map((obj) => (
                <Post
                  key={obj._id}
                  id={obj._id}
                  title={obj.title}
                  text={obj.text}
                  category={obj.category}
                  user={{ fullName: obj.user?.username, role: obj.user?.role }}
                  createdAt={obj.createdAt}
                  viewsCount={obj.viewsCount}
                  commentsCount={obj.amountOfComments}
                  tags={obj.tags || []}
                  isEditable={Boolean(authData?._id && obj.user?._id === authData._id)}
                  onClickSortTag={(tagName) => updateQuery({ tag: tagName, page: 1 })}
                />
              ))}

              {totalPages > 1 && (
                <div style={{ display: "flex", justifyContent: "center", marginTop: 20 }}>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(e, value) => updateQuery({ page: value })}
                    color="primary"
                  />
                </div>
              )}
            </>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <TagsBlock
            items={tags}
            isLoading={tagsStatusLoading === StatusLoading.LOADING}
            activeTag={tag}
            onClickSortTag={(tagName) => updateQuery({ tag: tagName, page: 1 })}
          />
        </Grid>
      </Grid>
    </div>
  );
};
