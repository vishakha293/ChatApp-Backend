const { io } = require("socket.io-client");
const readline = require("readline");

// CHANGE USERNAME HERE
const USERNAME = "vedant";

// Connect to server
const socket = io("http://localhost:3000");

// Setup terminal input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// When connected to server
socket.on("connect", () => {
  console.log(`✅ Connected as ${USERNAME}`);
  console.log("💬 Type a message and press Enter\n");
});

// Send message when user types
rl.on("line", (input) => {
  if (input.trim() !== "") {
    socket.emit("sendMessage", {
      username: USERNAME,
      message: input,
    });
  }
});

// Receive messages
socket.on("receiveMessage", (data) => {
  console.log(
    `📨 ${data.username}: ${data.message}`
  );
});

// Handle disconnect
socket.on("disconnect", () => {
  console.log("🔴 Disconnected from server");
  rl.close();
});
