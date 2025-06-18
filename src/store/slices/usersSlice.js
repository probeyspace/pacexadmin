import { createSlice } from "@reduxjs/toolkit";

const usersSlice = createSlice({
  name: "users",
  initialState: null,
  reducers: {
    setUsers: (state, action) => {
      return action.payload;
    },
    addUser: (state, action) => {
      state.push(action.payload);
    },
    removeUser: (state, action) => {
      return state.filter((user) => user.id !== action.payload);
    },

    verifyUser: (state, action) => {
      const user = state.find((user) => user.id === action.payload.id);
      if (user) {
        user.profile.isVerified = true;
      }
    },
    restrictUser: (state, action) => {
      const user = state.find((user) => user.id === action.payload.id);
      if (user) {
        user.isRestricted = true;
      }
    },
  },
});

export const { setUsers, addUser, removeUser, verifyUser, restrictUser } =
  usersSlice.actions;

export default usersSlice.reducer;
