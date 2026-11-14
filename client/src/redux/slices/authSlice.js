import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

import { StatusLoading } from "./postSlice"
import axios from '../../axios';

const SLICE_NAME = "auth"

export const loginAccount = createAsyncThunk(
  `${SLICE_NAME}/loginAccount`,
  async (params) => {
    const { data } = await axios.post("/auth/login", params);
    return data;
  }
)

export const fetchAuthMe = createAsyncThunk(
  `${SLICE_NAME}/fetchAuthMe`,
  async () => {
    const { data } = await axios.get("/auth/me");
    return data;
  }
)

export const registerMe = createAsyncThunk(
  `${SLICE_NAME}/registerMe`,
  async (params) => {
    const { data } = await axios.post("/auth/register", params);
    return data;
  }
)

export const deleteAccount = createAsyncThunk(
  `${SLICE_NAME}/deleteAccount`,
  async () => {
    const { data } = await axios.delete("/auth/delete");
    window.localStorage.removeItem("token")
    return data;
  }
)

const initialState = {
  data: null,
  status: StatusLoading.LOADING,
}

export const authSlice = createSlice({
  name: SLICE_NAME,
  initialState,
  reducers: {
    logout: (state) => {
      state.data = null;
      state.status = StatusLoading.LOADING;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginAccount.pending, (state) => {
        state.data = null;
        state.status = StatusLoading.LOADING;
      })
      .addCase(loginAccount.fulfilled, (state, action) => {
        state.data = action.payload;
        state.status = StatusLoading.COMPLETE;
      })
      .addCase(loginAccount.rejected, (state) => {
        state.data = null;
        state.status = StatusLoading.ERROR;
      });

    builder
      .addCase(fetchAuthMe.pending, (state) => {
        state.data = null;
        state.status = StatusLoading.LOADING;
      })
      .addCase(fetchAuthMe.fulfilled, (state, action) => {
        state.data = action.payload;
        state.status = StatusLoading.COMPLETE;
      })
      .addCase(fetchAuthMe.rejected, (state) => {
        state.data = null;
        state.status = StatusLoading.ERROR;
      });

    builder
      .addCase(registerMe.pending, (state) => {
        state.data = null;
        state.status = StatusLoading.LOADING;
      })
      .addCase(registerMe.fulfilled, (state, action) => {
        state.data = action.payload;
        state.status = StatusLoading.COMPLETE;
      })
      .addCase(registerMe.rejected, (state) => {
        state.data = null;
        state.status = StatusLoading.ERROR;
      });
  },
})

export const selectIsAuth = (state) => Boolean(state.auth.data);
export const selectAuthData = (state) => state.auth.data;

export const { logout } = authSlice.actions;

export default authSlice.reducer;