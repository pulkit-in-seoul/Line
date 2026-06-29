import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { addNewPost } from "../controllers/post.controller.js";
import { upload } from "../middlewares/multer.js";
import {
  deleteConversation,
  deleteMessage,
  getConversations,
  getMessage,
  getOrCreateConversation,
  muteConversation,
  readMessage,
  sendMessage,
  unmuteConversation,
} from "../controllers/message.controller.js";
const messageRoute = express.Router();

messageRoute.get("/conversations", isAuth, getConversations);
messageRoute.post("/conversation/:id", isAuth, getOrCreateConversation);
messageRoute.post("/send/:id", isAuth, sendMessage);
messageRoute.get("/messages/:id", isAuth, getMessage);
messageRoute.put("/read/:senderId", isAuth, readMessage);
messageRoute.delete("/delete", isAuth, deleteMessage);
messageRoute.delete("/delete/:convId", isAuth, deleteConversation);
messageRoute.post("/mute/:convId", isAuth, muteConversation);
messageRoute.post("/unmute/:convId", isAuth, unmuteConversation);

export default messageRoute;
