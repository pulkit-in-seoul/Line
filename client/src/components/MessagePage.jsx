import { useState, useEffect } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { useSelector } from "react-redux";
import ChatList from "./ChatList";
import ChatBox from "./ChatBox";
import { useParams } from "react-router-dom";
import { socket } from "../socket";

const MessagePage = () => {
  const { user } = useSelector(state => state.user);
  const { id } = useParams();
  const [conversations, setConversations] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  // ✅ Connection App.jsx already manage karta hai.
  // Yahan sirf identity (re-)emit karte hain agar zaroorat ho.
  useEffect(() => {
    if (user?._id) {
      socket.emit("identity", { userId: user._id });
    }
  }, [user?._id]);

  // Conversations fetch karna
  useEffect(() => {
    const fetchConversations = async () => {
      const { data } = await axios.get(
        `${serverUrl}/api/message/conversations`,
        { withCredentials: true }
      );
      setConversations(data.conversations);

      if (id) {
        const found = data.conversations.find(conv =>
          conv.participants.some(p => p._id === id)
        );

        if (found) {
          setSelectedChat(found);
        } else {
          const { data: convData } = await axios.post(
            `${serverUrl}/api/message/conversation/${id}`,
            {},
            { withCredentials: true }
          );
          setSelectedChat(convData.conversation);
          setConversations(prev => [convData.conversation, ...prev]);
        }
      }
    };
    fetchConversations();
  }, [id]);

  // Online users sunna
  useEffect(() => {
    socket.on("getOnlineUsers", (users) => {
      setOnlineUsers(users);
    });
    return () => socket.off("getOnlineUsers");
  }, []);

  // Naya message aane par conversation list update + sabse upar le jao
  useEffect(() => {
    if (!user?._id) return;

    const handleNewMessage = (msg) => {
      console.log("FRONTEND newMessage:", msg);

      setConversations((prev) => {
        const otherId =
          msg.senderId?.toString() === user._id?.toString()
            ? msg.receiverId?.toString()
            : msg.senderId?.toString();

        console.log("otherId:", otherId);
        console.log(
          "conv participants:",
          prev.map((c) => c.participants.map((p) => p._id?.toString()))
        );

        const idx = prev.findIndex((conv) =>
          conv.participants.some((p) => p._id?.toString() === otherId)
        );

        console.log("idx found:", idx);

        if (idx === -1) return prev;

        const updatedConv = {
          ...prev[idx],
          lastMessage: msg.message,
          lastMessageTime: msg.createdAt || new Date(),
        };

        const rest = prev.filter((_, i) => i !== idx);
        return [updatedConv, ...rest];
      });
    };

    socket.on("newMessage", handleNewMessage);

    return () => socket.off("newMessage", handleNewMessage);
  }, [user?._id]);

  const getOtherUser = (conversation) =>
    conversation.participants.find(p => p._id !== user._id);

  return (
    <div className="messages-page">
      {/* LEFT — Chat List */}
      <ChatList
        className={selectedChat ? "hidden" : ""}
        setSelectedChat={setSelectedChat}
        conversations={conversations}
        setConversations={setConversations}
        currentUser={user}
        selectedChat={selectedChat}
        setSelectedChat={setSelectedChat}
        onlineUsers={onlineUsers}
        getOtherUser={getOtherUser}
      />

      {/* RIGHT — ChatBox */}
      {selectedChat ? (
        <ChatBox
          onBack={() => setSelectedChat(null)}
          key={selectedChat._id}
          conversation={selectedChat}
          currentUser={user}
          otherUser={getOtherUser(selectedChat)}
          onlineUsers={onlineUsers}
        />
      ) : (
        <div className="no-chat-selected">
          <div className="empty-state">
            <div className="icon">💬</div>
            <h2>Your Messages</h2>
            <p>Send a message to start a conversation</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessagePage;