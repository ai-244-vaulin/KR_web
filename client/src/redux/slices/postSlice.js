import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../axios";

const SLICE_NAME = "posts";

export const StatusLoading = Object.freeze({
  LOADING: "loading",
  ERROR: "error",
  COMPLETE: "complete",
});

export const fetchPosts = createAsyncThunk(
  `${SLICE_NAME}/fetchPosts`,
  async (params, thunkAPI) => {
    const { category, tag } = params;

    const queryParams = {
      category,
      tag,
    }

    const { data } = await axios.get("/posts", {
      params: queryParams,
    });

    if (data.length === 0) {
      return thunkAPI.rejectWithValue("Error occured. No posts");
    }

    return thunkAPI.fulfillWithValue(data);
  }
);

export const fetchTags = createAsyncThunk(
  `${SLICE_NAME}/fetchTags`,
  async (params, thunkAPI) => {
    const { data } = await axios.get("/posts/tags");

    if (data.length === 0) {
      return thunkAPI.rejectWithValue("Error occured. No tags");
    }

    return thunkAPI.fulfillWithValue(data);
  }
);

export const deleteOnePost = createAsyncThunk(
  `${SLICE_NAME}/deleteOnePost`,
  async (params, thunkAPI) => {
    const { id } = params;
    const { data } = await axios.delete(`/posts/${id}`);

    if (data.length === 0) {
      return thunkAPI.rejectWithValue("Error occured. Cannot delete post");
    }

    return thunkAPI.fulfillWithValue(data);
  }
);


const initialState = {
  posts: [],
  postsStatusLoading: StatusLoading.LOADING,

  tags: [],
  tagsStatusLoading: StatusLoading.LOADING,
};

export const postSlice = createSlice({
  name: SLICE_NAME,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.posts = [];
        state.postsStatusLoading = StatusLoading.LOADING;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.posts = action.payload;
        state.postsStatusLoading = StatusLoading.COMPLETE;
      })
      .addCase(fetchPosts.rejected, (state) => {
        state.posts = [];
        state.postsStatusLoading = StatusLoading.ERROR;
      });

    builder
      .addCase(fetchTags.pending, (state) => {
        state.tags = [];
        state.tagsStatusLoading = StatusLoading.LOADING;
      })
      .addCase(fetchTags.fulfilled, (state, action) => {
        state.tags = action.payload;
        state.tagsStatusLoading = StatusLoading.COMPLETE;
      })
      .addCase(fetchTags.rejected, (state) => {
        state.tags = [];
        state.tagsStatusLoading = StatusLoading.ERROR;
      });
  },
});

export const selectPost = (state) => state.posts;

export const { setPosts, setTags } = postSlice.actions;

export default postSlice.reducer;
