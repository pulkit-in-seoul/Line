import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  loading: true,
  posts: [],
  userPosts: [],
  myLikes: [],
  myBookmarks: [],
  mySuggestions: [],
};
const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setuser: (state, action) => {
      state.user = action.payload;
      state.loading = false;
      if (action.payload) state.myBookmarks = state.user.bookmarks;
    },
    setPosts: (state, action) => {
      state.posts = action.payload;
    },
    addNewPost: (state, action) => {
      state.posts.unshift(action.payload);
    },
    removePost: (state, action) => {
      state.posts = state.posts.filter((post) => post._id !== action.payload);
    },

    setUserPosts: (state, action) => {
      state.userPosts = action.payload;
    },

    setMySuggestion: (state, action) => {
      state.mySuggestions = action.payload;
    },

    setMyLikes: (state, action) => {
      state.myLikes = action.payload;
    },
    addLiked: (state, action) => {
      const exists = state.myLikes.some(
        (item) => item?._id?.toString() === action.payload._id.toString(),
      );
      if (!exists) {
        state.myLikes = [action.payload, ...state.myLikes];
      }
    },
    removeLiked: (state, action) => {
      const postId =
        typeof action.payload === "object"
          ? action.payload._id
          : action.payload;

      state.myLikes = state.myLikes.filter(
        (post) => String(post._id) !== String(postId),
      );
    },
    addBookmark: (state, action) => {
      const exists = state.myBookmarks.some(
        (post) => post?._id?.toString() === action.payload.toString(),
      );
      if (!exists) {
        state.myBookmarks = [action.payload, ...state.myBookmarks];
      }
    },
    removeBookmark: (state, action) => {
      const postId =
        typeof action.payload === "object"
          ? action.payload._id
          : action.payload;

      state.myBookmarks = state.myBookmarks.filter(
        (id) => String(id) !== String(postId),
      );
    },
  },
});
export const {
  setuser,
  setPosts,
  addNewPost,
  removePost,
  setUserPosts,
  setMySuggestion,
  setMyLikes,
  addLiked,
  removeLiked,
  addBookmark,
  removeBookmark,
} = userSlice.actions;

export default userSlice.reducer;
