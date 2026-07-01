import { useState, useRef, useEffect } from "react";
import { IoSearch } from 'react-icons/io5';
import { MdOutlineEdit } from 'react-icons/md';
import { BsThreeDotsVertical, BsBellSlash, BsBell, BsChatDots, BsTelephone, BsTrash } from 'react-icons/bs';
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import axios from "axios";
import { serverUrl } from "../App";

// ✅ Instagram jaisa short time format: 1w, 14h, 5m, wagera
const formatChatTime = (date) => {
  const now = new Date();
  const diffMs = now - new Date(date);
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);
  const diffWeek = Math.floor(diffDay / 7);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);

  if (diffSec < 60) return "now";
  if (diffMin < 60) return `${diffMin}m`;
  if (diffHr < 24) return `${diffHr}h`;
  if (diffDay < 7) return `${diffDay}d`;
  if (diffWeek < 4) return `${diffWeek}w`;
  if (diffMonth < 12) return `${diffMonth}mo`;
  return `${diffYear}y`;
};

const ChatList = ({ conversations, setConversations, currentUser, selectedChat, setSelectedChat, onlineUsers, getOtherUser }) => {
  const [menuOpen, setMenuOpen] = useState(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const [muteModal, setMuteModal] = useState(null);
  const [mutedConvs, setMutedConvs] = useState([]); // ✅ muted convs track

  // ✅ Load muted conversations on mount
  useEffect(() => {
    const loadMuted = () => {
      const muted = conversations
        .filter(conv => {
          const muteEntry = conv.mutedChats?.find(
            m => m.userId?.toString() === currentUser._id?.toString()
          );
          if (!muteEntry) return false;
          // expire check
          if (!muteEntry.mutedUntil) return true; // hamesha
          return new Date(muteEntry.mutedUntil) > new Date();
        })
        .map(conv => conv._id);
      setMutedConvs(muted);
    };
    loadMuted();
  }, [conversations]);

  // Outside click se menu band
  useEffect(() => {
    const handleClick = () => setMenuOpen(null);
    if (menuOpen) document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [menuOpen]);

  const handleDotsClick = (e, convId) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuPos({
      top: rect.bottom + window.scrollY + 4,
      left: rect.left + window.scrollX - 150,
    });
    setMenuOpen(prev => prev === convId ? null : convId);
  };

  // ✅ Mute — Backend se connect
  const handleMute = async (convId, duration) => {
    try {
      const isMuted = mutedConvs.includes(convId);

      if (isMuted) {
        // Unmute
        await axios.post(
          `${serverUrl}/api/message/unmute/${convId}`,
          {},
          { withCredentials: true }
        );
        setMutedConvs(prev => prev.filter(id => id !== convId));
      } else {
        // Mute
        await axios.post(
          `${serverUrl}/api/message/mute/${convId}`,
          { duration },
          { withCredentials: true }
        );
        setMutedConvs(prev => [...prev, convId]);
      }

      setMuteModal(null);
      setMenuOpen(null);
    } catch (err) {
      console.log("Mute error:", err.response?.data);
    }
  };

  // ✅ Delete Chat — Backend se connect
  const handleDeleteChat = async (convId) => {
    try {
      await axios.delete(
        `${serverUrl}/api/message/delete/${convId}`,
        { withCredentials: true }
      );

      // UI se conversation hatao
      setConversations(prev => prev.filter(c => c._id !== convId));
      setMenuOpen(null);

      // Agar yahi chat selected thi toh deselect karo
      if (selectedChat?._id === convId) {
        setSelectedChat(null);
      }
    } catch (err) {
      console.log("Delete error:", err.response?.data);
    }
  };

  return (
    <div className="chat-list">
      <div className="chat-list-header">
        <h2>{currentUser.username}</h2>
        <button className="edit-btn"><MdOutlineEdit /></button>
      </div>

      <div className="search-box">
        <span><IoSearch /></span>
        <input type="text" placeholder="Search" />
      </div>

      <div className="messages-label">
        <h3>Messages</h3>
      </div>

      <div className="conversation-list">
        {conversations.map((conv) => {
          const other = getOtherUser(conv);
          const isOnline = onlineUsers.includes(other?._id);
          const isSelected = selectedChat?._id === conv._id;
          const isMuted = mutedConvs.includes(conv._id);

          return (
            <div
              key={conv._id}
              className={`conversation-item ${isSelected ? "active" : ""}`}
              onClick={() => setSelectedChat(conv)}
            >
              <div className="avatar-wrapper">
                <img src={other?.profileImage} alt={other?.username} />
                {isOnline && <span className="online-dot" />}
              </div>

              <div className="conv-info">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <h4>{other?.username || "Instagram User"}</h4>
                  {isMuted && <BsBellSlash size={12} color="#888" />}
                </div>
                <p className="last-msg">
                  {(() => {
                     const isOwnMsg = conv.lastMessageSender?.toString() === currentUser._id?.toString();
                    const prefix = isOwnMsg ? "You: " : "";
                    const msg = conv.lastMessage || "";
                    const trimmed = msg.length > 30 ? msg.slice(0, 30) + "..." : msg;
                    return prefix + trimmed;
                  })()}
                  {conv.lastMessageTime && (
                    <span> · {formatChatTime(conv.lastMessageTime)}</span>
                  )}
                </p>
              </div>


              {/* 3 Dots */}
              <button
                className="conv-dots-btn"
                onClick={(e) => handleDotsClick(e, conv._id)}
              >
                <BsThreeDotsVertical />
              </button>
            </div>
          );
        })}
      </div>

      {/* Dropdown Menu */}
      {menuOpen && createPortal(
        <div
          className="conv-dropdown"
          style={{ position: 'fixed', top: menuPos.top, left: menuPos.left, zIndex: 999 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button className="conv-dropdown-item" onClick={() => {
            mutedConvs.includes(menuOpen)
              ? handleMute(menuOpen, null) // unmute
              : setMuteModal(menuOpen);    // mute modal open
          }}>
            {mutedConvs.includes(menuOpen)
              ? <><BsBell size={16} /><span>Unmute</span></>
              : <><BsBellSlash size={16} /><span>Mute</span></>
            }
          </button>

          <button className="conv-dropdown-item" onClick={() => setMenuOpen(null)}>
            <BsChatDots size={16} />
            <span>Message</span>
          </button>

          <button className="conv-dropdown-item" onClick={() => setMenuOpen(null)}>
            <BsTelephone size={16} />
            <span>Calls</span>
          </button>

          <div className="conv-dropdown-divider" />

          <button className="conv-dropdown-item danger" onClick={() => handleDeleteChat(menuOpen)}>
            <BsTrash size={16} />
            <span>Delete Chat</span>
          </button>
        </div>,
        document.body
      )}

      {/* Mute Duration Modal */}
      {muteModal && createPortal(
        <>
          <div className="popup-backdrop" onClick={() => setMuteModal(null)} />
          <div className="delete-popup">
            <div className="popup-preview">
              <p>Kitne time ke liye mute karna hai?</p>
            </div>

            <button className="popup-btn" onClick={() => handleMute(muteModal, '8h')}>
              <BsBellSlash size={20} />
              <span>8 Ghante</span>
            </button>

            <button className="popup-btn" onClick={() => handleMute(muteModal, '1w')}>
              <BsBellSlash size={20} />
              <span>1 Hafta</span>
            </button>

            <button className="popup-btn" onClick={() => handleMute(muteModal, 'always')}>
              <BsBellSlash size={20} />
              <span>Hamesha</span>
            </button>

            <button className="popup-btn cancel-btn" onClick={() => setMuteModal(null)}>
              <IoClose size={20} />
              <span>Cancel</span>
            </button>
          </div>
        </>,
        document.body
      )}
    </div>
  );
};

export default ChatList;