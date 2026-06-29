import express from "express";
import { login, logout, register } from "../controllers/auth.controller.js";

const authRoute = express.Router();

authRoute.post("/register",register);
authRoute.post("/login",login);
authRoute.get("/logout",logout);
// authRoute.post("/forgot-password",);

export default authRoute;
