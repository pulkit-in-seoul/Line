import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDb from "./src/config/database.js";
import cookieParser from "cookie-parser";
import authRoute from "./src/routes/auth.route.js";
import userRoute from "./src/routes/user.route.js";
import postRoute from "./src/routes/post.route.js";
import messageRoute from "./src/routes/message.route.js";
import http from "http";
import { Server } from "socket.io";
import { initSocket } from "./socket.js"; // ✅ initSocket

// ✅ Sabse pehle
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000; // ✅ sahi order

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "https://line-1-88y0.onrender.com",
      "http://localhost:5174",
    ],
    credentials: true,
    methods: ["POST", "GET"],
  },
});

initSocket(io);

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://line-1-88y0.onrender.com",
      "http://localhost:5174",
    ],
    credentials: true,
  }),
);

app.use("/api/auth", authRoute);
app.use("/api/user", userRoute);
app.use("/api/post", postRoute);
app.use("/api/message", messageRoute);

app.get("/", (req, res) => {
  return res.status(200).json({ message: "Server running", success: true });
});

connectDb()
  .then(() => {
    console.log("Database connected");
    server.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((error) => console.log(error));
