import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../axios";

export const StatusLoading = {
  LOADING: "loading",
  ERROR: "error",
  COMPLETE: "complete",
};

export const fetchPosts = createAsyncThunk(
  "posts/fetchPosts",
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await axios.get("/posts", { params });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to load posts");
    }
  }
);

export const fetchTags = createAsyncThunk(
  "posts/fetchTags",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get("/posts/tags");
      return data;
    } catch (err) {
      return rejectWithValue("Failed to load tags");
    }
  }
);

export const deleteOnePost = createAsyncThunk(
  "posts/deleteOnePost",
  async ({ id }, { rejectWithValue }) => {
    try {
      await axios.delete(`/posts/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to delete post");
    }
  }
);

const postSlice = createSlice({
  name: "posts",
  initialState: {
    posts: [],
    total: 0,
    totalPages: 1,
    postsStatusLoading: StatusLoading.LOADING,
    postsError: null,
    tags: [],
    tagsStatusLoading: StatusLoading.LOADING,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.postsStatusLoading = StatusLoading.LOADING;
        state.postsError = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.posts = action.payload.items || [];
        state.total = action.payload.total || 0;
        state.totalPages = action.payload.totalPages || 1;
        state.postsStatusLoading = StatusLoading.COMPLETE;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.posts = [];
        state.postsStatusLoading = StatusLoading.ERROR;
        state.postsError = action.payload;
      })
      .addCase(fetchTags.pending, (state) => {
        state.tagsStatusLoading = StatusLoading.LOADING;
      })
      .addCase(fetchTags.fulfilled, (state, action) => {
        state.tags = action.payload || [];
        state.tagsStatusLoading = StatusLoading.COMPLETE;
      })
      .addCase(fetchTags.rejected, (state) => {
        state.tags = [];
        state.tagsStatusLoading = StatusLoading.ERROR;
      })
      .addCase(deleteOnePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter((p) => p._id !== action.payload);
      });
  },
});

export const selectPost = (state) => state.posts;
export default postSlice.reducer;
