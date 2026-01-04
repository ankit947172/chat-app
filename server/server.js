require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const mongoose = require("mongoose");
const authRoutes = require("./routes/authRoutes");

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection (Mock or Real)
// mongoose.connect(process.env.MONGO_URI).then(() => console.log("DB Connected"));

// Routes
app.use("/api/auth", authRoutes);

// --- Socket.io Architecture ---
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // Your React Client URL
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log(`User Connected: ${socket.id}`);

  // Join a specific chat room
  socket.on("join_room", (room) => {
    socket.join(room);
    console.log(`User ${socket.id} joined room: ${room}`);
  });

  // Handle Real-time Messages
  socket.on("send_message", (data) => {
    // Broadcast to everyone else in the room
    socket.to(data.room).emit("receive_message", data);
  });

  // Handle "User is Typing" with Debouncing on Frontend
  socket.on("typing", (data) => {
    socket.to(data.room).emit("display_typing", data);
  });

  socket.on("disconnect", () => {
    console.log("User Disconnected", socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`SERVER RUNNING ON PORT ${PORT}`);
});
