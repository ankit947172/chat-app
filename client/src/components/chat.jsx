import React, { useEffect, useState, useMemo } from "react";
import io from "socket.io-client";

// Connect outside component to prevent multiple connections on re-renders
const socket = io.connect("http://localhost:3001");

const Chat = () => {
  const [currentMessage, setCurrentMessage] = useState("");
  const [messageList, setMessageList] = useState([]);
  const [room, setRoom] = useState("general");
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState("");

  // Generates a random name if you don't type one, e.g., "User_4521"
 
  const [username] = useState(() => {
    return (
      prompt("Enter your name:") || "User_" + Math.floor(Math.random() * 1000)
    );
  }); // Retrieve this from your JWT/Auth context

  // --- Real-time Logic ---
  useEffect(() => {
    // Join default room
    socket.emit("join_room", room);

    // Listen for incoming messages
    socket.on("receive_message", (data) => {
      setMessageList((list) => [...list, data]);
    });

    // Listen for typing indicator
    socket.on("display_typing", (data) => {
      setTypingUser(data.username);
      setIsTyping(true);
      // Hide typing indicator after 3 seconds of inactivity
      setTimeout(() => setIsTyping(false), 3000);
    });

    // Cleanup listeners on unmount
    return () => {
      socket.off("receive_message");
      socket.off("display_typing");
    };
  }, [room]);

  // --- Debouncing Typing Indicator ---
  // We manually handle debounce here for the *emit* action
  const handleInputChange = (e) => {
    setCurrentMessage(e.target.value);

    // Emit "typing" event immediately on change, but could be throttled in production
    socket.emit("typing", { room, username });
  };

  const sendMessage = async () => {
    if (currentMessage !== "") {
      const messageData = {
        room,
        author: username,
        message: currentMessage,
        time:
          new Date(Date.now()).getHours() +
          ":" +
          new Date(Date.now()).getMinutes(),
      };

      await socket.emit("send_message", messageData);
      setMessageList((list) => [...list, messageData]);
      setCurrentMessage("");
    }
  };

  return (
    <div className="flex h-screen bg-base-200 p-4">
      {/* Sidebar */}
      <div className="w-1/4 bg-base-100 rounded-box p-4 shadow-lg mr-4">
        <h2 className="text-xl font-bold mb-4 text-primary">Active Rooms</h2>
        <ul className="menu bg-base-100 w-full rounded-box">
          <li>
            <a onClick={() => setRoom("general")} className="active">
              General
            </a>
          </li>
          <li>
            <a onClick={() => setRoom("devs")}>Dev Team</a>
          </li>
          <li>
            <a onClick={() => setRoom("design")}>Design</a>
          </li>
        </ul>
      </div>

      {/* Chat Window */}
      <div className="w-3/4 flex flex-col justify-between bg-base-100 rounded-box shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-primary p-4 text-white font-bold shadow-md">
          Chat Room: {room}
        </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messageList.map((msg, index) => {
            const isMe = msg.author === username;
            return (
              <div
                key={index}
                className={`chat ${isMe ? "chat-end" : "chat-start"}`}
              >
                <div className="chat-image avatar">
                  <div className="w-10 rounded-full">
                    <img
                      src={`https://ui-avatars.com/api/?name=${msg.author}`}
                      alt="avatar"
                    />
                  </div>
                </div>
                <div className="chat-header">
                  {msg.author}
                  <time className="text-xs opacity-50 ml-1">{msg.time}</time>
                </div>
                <div
                  className={`chat-bubble ${
                    isMe ? "chat-bubble-primary" : "chat-bubble-secondary"
                  }`}
                >
                  {msg.message}
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && typingUser !== username && (
            <div className="text-sm text-gray-500 italic ml-4">
              {typingUser} is typing...
            </div>
          )}
        </div>

        {/* Input Footer */}
        <div className="p-4 bg-base-200 flex gap-2">
          <input
            type="text"
            value={currentMessage}
            placeholder="Type your message..."
            className="input input-bordered w-full focus:input-primary"
            onChange={handleInputChange}
            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
          />
          <button onClick={sendMessage} className="btn btn-primary">
            Send <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
