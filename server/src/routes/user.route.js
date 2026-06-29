import express from "express";
import {
  editProfile,
  followOrUnfollow,
  getCurrentUser,
  getProfile,
  getSuggestedUsers,
  searchUser,
} from "../controllers/user.controller.js";
import isAuth from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";

const userRoute = express.Router();
userRoute.get("/user", isAuth, getCurrentUser);
userRoute.get("/:id/profile", isAuth, getProfile);
userRoute.post("/profile/edit", isAuth, upload.single("image"), editProfile);
userRoute.get("/my-suggestions", isAuth, getSuggestedUsers);
userRoute.post("/follow-or-unfollow/:id", isAuth, followOrUnfollow);
userRoute.get("/search", isAuth, searchUser);
export default userRoute;
