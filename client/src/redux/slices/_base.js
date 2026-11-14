import { createSlice } from '@reduxjs/toolkit'

const SLICE_NAME = ""

const initialState = {
  value: 0,
}

export const counterSlice = createSlice({
  name: SLICE_NAME,
  initialState,
  reducers: {

  },
})

export const { } = counterSlice.actions

export default counterSlice.reducer