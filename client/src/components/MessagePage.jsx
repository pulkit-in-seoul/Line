import { useState, useEffect } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { useSelector } from "react-redux";
import ChatList from "./ChatList";
import ChatBox from "./ChatBox";
import { io } from "socket.io-client";
import { useRef } from "react";
import { useParams } from "react-router-dom";
import { socket } from "../socket";

const MessagePage = () => {
  const { user } = useSelector(state => state.user);
  const { id } = useParams();
  const [conversations, setConversations] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);



  useEffect(() => {
    if (user?._id) {
      socket.io.opts.query = { userId: user._id };
      socket.connect();
    }
    return () => socket.disconnect();
  }, [user]);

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