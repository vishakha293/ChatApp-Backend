const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();
const socketAuth = require("./middleware/socketAuth.middleware");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth.routes");
const chatSocket = require("./sockets/chat.socket");
const userRoutes = require("./routes/user.routes");
const chatRoutes = require("./routes/chat.routes");
const path = require("path");

const app = express();
const server = http.createServer(app);

// Middleware
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chats", chatRoutes);
app.use("/uploads", express.static("uploads"));

// Socket.IO
const io = new Server(server, {
  cors: { origin: "*" },
});
io.use(socketAuth);
chatSocket(io);

// DB Connection
connectDB();

// Test route
app.get("/", (req, res) => {
  res.send("Chat Server is running 🚀");
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
