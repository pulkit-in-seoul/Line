import { io } from "socket.io-client";

export const socket = io("https://line-iula.onrender.com", {
  withCredentials: true,
  autoConnect: false,
  transports: ["websocket"], 
});
