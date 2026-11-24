import { configureStore } from "@reduxjs/toolkit";
import postSlice from "./slices/postSlice";
import authSlice from "./slices/authSlice";
import bookmarkSlice from "./slices/bookmarkSlice";

export const store = configureStore({
  reducer: {
    posts: postSlice,
    auth: authSlice,
    bookmarks: bookmarkSlice,
  },
});
