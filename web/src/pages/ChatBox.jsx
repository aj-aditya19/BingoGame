import React, { useEffect, useState, useRef } from "react";
import { socket } from "../services/socket";
import { playSound } from "../utils/sound";
import "../styles/ChatBox.css";

const ChatBox = ({ roomId, myUserId, myName }) => {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [isOpen, setIsOpen] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const handleReceive = (data) => {
      setMessages((prev) => [...prev, data]);
      if (data.senderId !== myUserId) playSound("message");
      setIsOpen((currentlyOpen) => {
        if (!currentlyOpen) {
          setUnreadCount((count) => count + 1);
        }
        return currentlyOpen;
      });
    };

    socket.on("chat:receive", handleReceive);

    return () => {
      socket.off("chat:receive", handleReceive);
    };
  }, [myUserId]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const sendMessage = () => {
    if (text.trim() === "") return;

    socket.emit("chat:send", {
      roomId,
      message: text.trim(),
      senderId: myUserId,
      senderName: myName || "Player",
    });

    setText("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  const toggleChat = () => {
    setIsOpen((prev) => !prev);
    if (!isOpen) {
      setUnreadCount(0);
    }
  };

  return (
    <div className="chatbox-container">
      <button
        type="button"
        className="chatbox-header"
        onClick={toggleChat}
        aria-expanded={isOpen}
      >
        <span className="chatbox-header-left">
          <span className="chatbox-live-dot"></span>
          Chat
        </span>

        <span className="chatbox-header-right">
          {!isOpen && unreadCount > 0 && (
            <span className="chatbox-unread-badge">{unreadCount}</span>
          )}
          <span
            className={`chatbox-arrow ${isOpen ? "open" : ""}`}
            aria-hidden="true"
          >
            ▾
          </span>
        </span>
      </button>

      {isOpen && (
        <>
          <div className="chatbox-messages">
            {messages.length === 0 && (
              <div className="chatbox-empty">
                No messages yet. Say hi to your opponent.
              </div>
            )}

            {messages.map((msg, index) => (
              <div
                key={index}
                className={
                  msg.senderId === myUserId
                    ? "chatbox-message my-message"
                    : "chatbox-message other-message"
                }
              >
                <span className="chatbox-sender">{msg.senderName}</span>
                <span className="chatbox-text">{msg.message}</span>
                <span className="chatbox-time">{msg.time}</span>
              </div>
            ))}
            <div ref={chatEndRef}></div>
          </div>

          <div className="chatbox-input-area">
            <input
              type="text"
              value={text}
              placeholder="Type a message..."
              maxLength={200}
              onChange={(e) => setText(e.target.value)}
              onKeyPress={handleKeyPress}
              className="chatbox-input"
            />
            <button
              onClick={sendMessage}
              className="chatbox-send-btn"
              disabled={text.trim() === ""}
              aria-label="Send message"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M3 10h13M10 4l6 6-6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default ChatBox;
