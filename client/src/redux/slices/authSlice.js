import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../axios";

export const loginAccount = createAsyncThunk(
  "auth/loginAccount",
  async (params, { rejectWithValue }) => {
    try {
      const { data } = await axios.post("/auth/login", params);
      if (data.token) {
        window.localStorage.setItem("token", data.token);
      }
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Invalid email or password");
    }
  }
);

export const fetchAuthMe = createAsyncThunk(
  "auth/fetchAuthMe",
  async (_, { rejectWithValue }) => {
    if (!window.localStorage.getItem("token")) {
      return rejectWithValue("No token");
    }
    try {
      const { data } = await axios.get("/auth/me");
      return data;
    } catch (err) {
      window.localStorage.removeItem("token");
      return rejectWithValue("Session expired");
    }
  }
);

export const registerMe = createAsyncThunk(
  "auth/registerMe",
  async (params, { rejectWithValue }) => {
    try {
      const { data } = await axios.post("/auth/register", params);
      if (data.token) {
        window.localStorage.setItem("token", data.token);
      }
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to register");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    data: null,
    status: "idle",
    error: null,
  },
  reducers: {
    logout: (state) => {
      window.localStorage.removeItem("token");
      state.data = null;
      state.status = "idle";
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginAccount.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginAccount.fulfilled, (state, action) => {
        state.data = action.payload;
        state.status = "complete";
      })
      .addCase(loginAccount.rejected, (state, action) => {
        state.data = null;
        state.status = "error";
        state.error = action.payload;
      })
      .addCase(fetchAuthMe.fulfilled, (state, action) => {
        state.data = action.payload;
        state.status = "complete";
      })
      .addCase(fetchAuthMe.rejected, (state) => {
        state.data = null;
        state.status = "idle";
      })
      .addCase(registerMe.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(registerMe.fulfilled, (state, action) => {
        state.data = action.payload;
        state.status = "complete";
      })
      .addCase(registerMe.rejected, (state, action) => {
        state.data = null;
        state.status = "error";
        state.error = action.payload;
      });
  },
});

export const selectIsAuth = (state) => Boolean(state.auth.data);
export const selectAuthData = (state) => state.auth.data;
export const selectIsModerator = (state) => state.auth.data?.role === "moderator";

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
