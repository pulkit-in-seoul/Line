import User from "./src/models/user.model.js";

const userSocketMap = {};
let _io = null;

export const getIO = () => {
  if (!_io) throw new Error("Socket initialize nahi hua!");
  return _io;
};

export const getReceiverSocketId = (userId) => {
  return userSocketMap[userId?.toString()];
};

export const initSocket = (ioInstance) => {
  _io = ioInstance;

  _io.on("connection", (socket) => {
    console.log("Connected:", socket.id);
    let currentUserId = null;

    socket.on("identity", async ({ userId }) => {
      try {
        if (!userId) return;
        currentUserId = userId;
        userSocketMap[userId.toString()] = socket.id;

        console.log("UserSocketMap:", userSocketMap); // debug

        _io.emit("getOnlineUsers", Object.keys(userSocketMap));
      } catch (error) {
        console.log(error);
      }
    });

    socket.on("disconnect", async () => {
      console.log("Disconnected:", socket.id);
      if (currentUserId) {
        delete userSocketMap[currentUserId];
        await User.findByIdAndUpdate(currentUserId, { isOnline: false });
        _io.emit("getOnlineUsers", Object.keys(userSocketMap));
      }
    });
  });
};