import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { IoCallOutline } from 'react-icons/io5';
import { BsCameraVideo, BsInfoCircle, BsEmojiSmile, BsMicFill, BsSendFill } from 'react-icons/bs';
import { IoIosArrowBack } from 'react-icons/io';
import { socket } from "../socket";
import { BsTrash, BsTrash3, BsXLg, BsCheckCircle, BsCircle } from 'react-icons/bs';
import { TbSendOff } from "react-icons/tb";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const formatTime = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const ChatBox = ({ conversation, currentUser, otherUser, onlineUsers, onBack }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [selectMode, setSelectMode] = useState(false);
  const bottomRef = useRef(null);
  const navigate = useNavigate();


  useEffect(() => {
    const fetchMessages = async () => {
      const { data } = await axios.get(
        `${serverUrl}/api/message/messages/${otherUser._id}`,
        { withCredentials: true }
      );
      setMessages(data.messages);
    };
    fetchMessages();
  }, [otherUser._id]);


  useEffect(() => {
    if (!socket) return;
    socket.off("newMessage");

    socket.on("newMessage", (msg) => {
      console.log("New message aaya:", msg);

      const isRelevant =
        (msg.senderId?.toString() === otherUser._id?.toString() &&
          msg.receiverId?.toString() === currentUser._id?.toString()) ||
        (msg.senderId?.toString() === currentUser._id?.toString() &&
          msg.receiverId?.toString() === otherUser._id?.toString());

      if (isRelevant) {
        setMessages(prev => {
          const alreadyExists = prev.some(m => m._id === msg._id);
          if (alreadyExists) return prev;
          return [...prev, msg];
        });
      }
    });

    return () => socket.off("newMessage");
  }, [otherUser._id, currentUser._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    await axios.post(
      `${serverUrl}/api/message/send/${otherUser._id}`,
      { message: newMessage },
      { withCredentials: true }
    );
    setNewMessage("");
  };

  const handleDelete = async (deleteFor) => {

    if (deleteFor === 'everyone') {
      // ✅ Check — koi bhi received message select hai?
      const hasOtherMsg = selectedMessages.some(msgId => {
        const msg = messages.find(m => m._id === msgId);
        return msg?.senderId?.toString() !== currentUser._id?.toString();
      });

      if (hasOtherMsg) {
        toast.error("You can delete only yours")
        return;
      }
    }

    try {
      await axios.delete(`${serverUrl}/api/message/delete`, {
        data: { messageIds: selectedMessages, deleteFor },
        withCredentials: true
      });

      if (deleteFor === 'everyone') {
        socket.emit('messagesDeleted', {
          messageIds: selectedMessages,
          deleteFor: 'everyone'
        });
      }

      // UI se hatao
      setMessages(prev =>
        prev.filter(msg => !selectedMessages.includes(msg._id))
      );

      cancelSelection();

    } catch (err) {
      console.log("Delete error:", err.response?.data);
    }
  };

  useEffect(() => {
    socket.on('messagesSeen', ({ by }) => {
      setMessages(prev =>
        prev.map(msg =>
          msg.receiverId === by ? { ...msg, isRead: true } : msg
        )
      );
    });
  }, [])

  useEffect(() => {
    if (otherUser) {
      axios.put(`${serverUrl}/api/message/read/${otherUser?._id}`, {}, { withCredentials: true });
    }
  }, [otherUser]);

  useEffect(() => {
    socket.on('messagesDeleted', ({ messageIds }) => {
      setMessages(prev =>
        prev.filter(msg => !messageIds.includes(msg._id))
      );
    });

    return () => socket.off('messagesDeleted');
  }, []);

  const pressTimer = useRef(null);

  const handlePressStart = (msgId) => {
    pressTimer.current = setTimeout(() => {
      setSelectMode(true);
      setSelectedMessages([msgId]); // pehla message select
    }, 500); // 500ms long press
  };

  const handlePressEnd = () => {
    clearTimeout(pressTimer.current);
  };

  const handleMessageClick = (msgId) => {
    if (!selectMode) return;

    setSelectedMessages(prev =>
      prev.includes(msgId)
        ? prev.filter(id => id !== msgId) // deselect
        : [...prev, msgId]                // select
    );
  };

  const cancelSelection = () => {
    setSelectMode(false);
    setSelectedMessages([]);
  };


  const isOnline = onlineUsers.includes(otherUser._id);

  const handleVideoCall = (chatPartner) => {
    navigate("/call", {
      state: {
        roomId: `${currentUser._id}-${otherUser._id}`,
        callerName: otherUser.username,
        avatarUrl:otherUser.profileImage,
      },
    });
  };

  return (
    <div className="chatbox">
      {/* Header */}
      <div className="chatbox-header">
        <button className="back-btn" onClick={onBack}><IoIosArrowBack /></button>
        <div className="user-info">
          <div className="avatar-wrapper">
            <img src={otherUser.profileImage} alt={otherUser.username} />
            {isOnline && <span className="online-dot" />}
          </div>
          <div>
            <h4>{otherUser.username}</h4>
            <span className="status">{isOnline ? "Active now" : "Offline"}</span>
          </div>
        </div>
        <div className="header-actions">
          <button><IoCallOutline /></button>
          <button onClick={handleVideoCall}><BsCameraVideo /></button>
          <button><BsInfoCircle /></button>
        </div>
      </div>


      {selectMode && (
        <div className="selection-bar">
          <button onClick={cancelSelection}><BsXLg /></button>
          <span>{selectedMessages.length} Selected</span>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => handleDelete('me')} title="Delete for Me">
              <BsTrash />
            </button>
            <button onClick={() => handleDelete('everyone')} title="Delete for Everyone">
              <TbSendOff />
            </button>
          </div>
        </div>
      )}


      <div className="messages-area">
        {messages?.map((msg) => (
          <div
            key={msg._id}
            className={`message-wrapper 
        ${msg.senderId?.toString() === currentUser._id?.toString() ? "sent" : "received"}
        ${selectedMessages.includes(msg._id) ? "msg-selected" : ""}
      `}
            onMouseDown={() => handlePressStart(msg._id)}
            onMouseUp={handlePressEnd}
            onTouchStart={() => handlePressStart(msg._id)}
            onTouchEnd={handlePressEnd}
            onClick={() => handleMessageClick(msg._id)}
          >
            {selectMode && (
              <span className={`message-wrapper 
        ${msg.senderId?.toString() === currentUser._id?.toString() ? "select-circle sent-select-circle" : "select-circle received-select-circle"}
        ${selectedMessages.includes(msg._id) ? "msg-selected" : ""}
      `} >
                {selectedMessages.includes(msg._id)
                  ? <BsCheckCircle color="#3797f0" />
                  : <BsCircle color="#888" />
                }
              </span>
            )}

            <div className="message-bubble">
              <p>{msg.message}</p>
            </div>
            <span className="msg-time">{formatTime(msg.createdAt)}</span>
            {msg.senderId?.toString() === currentUser._id?.toString() && (
              <span className="msg-red-sent">
                {msg.isRead ? "Read" : "Sent"}
              </span>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="chat-input">
        <button className="emoji-btn"><BsEmojiSmile /></button>
        <input
          type="text"
          placeholder="Message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <div className="input-actions">
          <button><BsMicFill /></button>
          <button onClick={handleSend}><BsSendFill /></button>
        </div>
      </div>
    </div>
  );
};

export default ChatBox;