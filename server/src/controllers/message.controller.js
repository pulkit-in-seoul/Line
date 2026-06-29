import Conversation from "../models/convertation.js";
import Message from "../models/message.model.js";
import { getIO, getReceiverSocketId } from "../../socket.js";

export const getOrCreateConversation = async (req, res) => {
  try {
    const senderId = req.userId;
    const receiverId = req.params.id;

    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
    })
      .populate("participants", "-password")
      .populate("messages");

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [senderId, receiverId],
        messages: [],
        lastMessage: "",
      });
      conversation = await conversation.populate("participants", "-password");
    }

    return res.status(200).json({ success: true, conversation });
  } catch (error) {
    return res.status(500).json({ message: `Error: ${error}` });
  }
};

export const getConversations = async (req, res) => {
  try {
    const userId = req.userId;
    const conversations = await Conversation.find({
      participants: { $in: [userId] },
    })
      .populate("participants", "-password")
      .sort({ lastMessageTime: -1 });

    return res.status(200).json({ success: true, conversations });
  } catch (error) {
    return res.status(500).json({ message: `Error: ${error}` });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const senderId = req.userId;
    const receiverId = req.params.id;
    const { message } = req.body;

    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [senderId, receiverId],
        messages: [],
      });
    }

    const newMessage = await Message.create({
      senderId,
      receiverId,
      message,
    });

    // ✅ Memory se socketId lo — DB se nahi
    const io = getIO();
    const receiverSocketId = getReceiverSocketId(receiverId.toString());
    const senderSocketId = getReceiverSocketId(senderId.toString());

    console.log("Receiver SocketId:", receiverSocketId);
    console.log("Sender SocketId:", senderSocketId);

    if (receiverSocketId)
      io.to(receiverSocketId).emit("newMessage", newMessage);
    if (senderSocketId) io.to(senderSocketId).emit("newMessage", newMessage);

    conversation.messages.push(newMessage._id);
    conversation.lastMessage = message;
    conversation.lastMessageTime = new Date();
    await conversation.save();

    return res.status(200).json({ message: "Send", newMessage, success: true });
  } catch (error) {
    return res.status(500).json({ message: `Send message Error ${error}` });
  }
};

export const getMessage = async (req, res) => {
  try {
    const senderId = req.userId;
    const receiverId = req.params.id;

    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
    }).populate("messages");

    if (!conversation) {
      return res.status(200).json({ messages: [], success: true });
    }

    const filteredMessages = conversation.messages.filter(
      (msg) =>
        !msg.deletedFor
          ?.map((id) => id.toString())
          .includes(senderId.toString()),
    );

    return res.status(200).json({ messages: filteredMessages, success: true });
  } catch (error) {
    return res.status(500).json({ message: `Get message Error ${error}` });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const { messageIds, deleteFor } = req.body;
    const userId = req.userId;

    if (!messageIds || messageIds.length === 0) {
      return res.status(400).json({ message: "No messages selected" });
    }

    if (deleteFor === "everyone") {
      const messages = await Message.find({
        _id: { $in: messageIds },
        senderId: userId, // sirf apne messages
      });

      if (messages.length === 0) {
        return res
          .status(403)
          .json({ message: "You can only delete your own messages" });
      }

      await Message.deleteMany({
        _id: { $in: messageIds },
        senderId: userId,
      });

      const io = getIO();
      messages.forEach((msg) => {
        const receiverSocketId = getReceiverSocketId(msg.receiverId.toString());
        if (receiverSocketId) {
          io.to(receiverSocketId).emit("messagesDeleted", { messageIds });
        }
      });
    } else {
      await Message.updateMany(
        { _id: { $in: messageIds } },
        { $addToSet: { deletedFor: userId } },
      );
    }

    return res.status(200).json({ success: true, message: "Deleted" });
  } catch (error) {
    return res.status(500).json({ message: `Delete error: ${error}` });
  }
};
export const readMessage = async (req, res) => {
  try {
    const { senderId } = req.params;
    const receiverId = req.userId;

    await Message.updateMany(
      { senderId, receiverId, isRead: false },
      { $set: { isRead: true } },
    );

    // ✅ getIO aur getReceiverSocketId use karo — jo tumhare paas already hai
    const io = getIO();
    const senderSocketId = getReceiverSocketId(senderId.toString());

    if (senderSocketId) {
      io.to(senderSocketId).emit("messagesSeen", { by: receiverId });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ message: `Error ${error}` });
  }
};


// controllers/conversation.controller.js
export const deleteConversation = async (req, res) => {
  try {
    const userId = req.userId;
    const { convId } = req.params;

    const conversation = await Conversation.findById(convId);

    if (!conversation) {
      return res.status(404).json({ message: "Conversation nahi mili" });
    }

    // ✅ Sirf participant delete kar sakta hai
    if (!conversation.participants.includes(userId)) {
      return res.status(403).json({ message: "Permission nahi hai" });
    }

    // Sirf apne liye delete — deletedFor array me add karo
    await Conversation.findByIdAndUpdate(convId, {
      $addToSet: { deletedFor: userId }
    });

    return res.status(200).json({ success: true, message: "Chat deleted" });
  } catch (error) {
    return res.status(500).json({ message: `Error: ${error}` });
  }
};

export const muteConversation = async (req, res) => {
  try {
    const userId = req.userId;
    const { convId } = req.params;
    const { duration } = req.body; // '8h' | '1w' | 'always'

    let mutedUntil = null;
    if (duration === '8h') {
      mutedUntil = new Date(Date.now() + 8 * 60 * 60 * 1000);
    } else if (duration === '1w') {
      mutedUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    }
    // 'always' = null

    // Pehle purana mute hatao
    await Conversation.findByIdAndUpdate(convId, {
      $pull: { mutedChats: { userId } }
    });

    // Naya mute add karo
    await Conversation.findByIdAndUpdate(convId, {
      $push: { mutedChats: { userId, mutedUntil } }
    });

    return res.status(200).json({ success: true, message: "Muted" });
  } catch (error) {
    return res.status(500).json({ message: `Mute error: ${error}` });
  }
};

// ✅ Unmute conversation
export const unmuteConversation = async (req, res) => {
  try {
    const userId = req.userId;
    const { convId } = req.params;

    await Conversation.findByIdAndUpdate(convId, {
      $pull: { mutedChats: { userId } }
    });

    return res.status(200).json({ success: true, message: "Unmuted" });
  } catch (error) {
    return res.status(500).json({ message: `Unmute error: ${error}` });
  }
};