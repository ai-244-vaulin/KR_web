import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../axios";

export const fetchBookmarks = createAsyncThunk(
  "bookmarks/fetchBookmarks",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get("/bookmarks");
      return data.items || [];
    } catch (err) {
      return rejectWithValue("Failed to load bookmarks");
    }
  }
);

export const addBookmark = createAsyncThunk(
  "bookmarks/addBookmark",
  async (postId, { rejectWithValue }) => {
    try {
      const { data } = await axios.post("/bookmarks", { postId });
      return data.bookmark;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to save post");
    }
  }
);

export const removeBookmark = createAsyncThunk(
  "bookmarks/removeBookmark",
  async (postId, { rejectWithValue }) => {
    try {
      await axios.delete(`/bookmarks/${postId}`);
      return postId;
    } catch (err) {
      return rejectWithValue("Failed to remove bookmark");
    }
  }
);

const bookmarkSlice = createSlice({
  name: "bookmarks",
  initialState: {
    items: [],
    loading: false,
  },
  reducers: {
    clearBookmarks: (state) => {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBookmarks.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBookmarks.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(fetchBookmarks.rejected, (state) => {
        state.loading = false;
      })
      .addCase(addBookmark.fulfilled, (state, action) => {
        if (action.payload) {
          state.items.unshift(action.payload);
        }
      })
      .addCase(removeBookmark.fulfilled, (state, action) => {
        state.items = state.items.filter((b) => (b.post?._id || b.post) !== action.payload);
      });
  },
});

export const selectBookmarks = (state) => state.bookmarks.items;
export const selectBookmarksLoading = (state) => state.bookmarks.loading;
export const { clearBookmarks } = bookmarkSlice.actions;
export default bookmarkSlice.reducer;
