const Message = require("../models/Message");

// userId -> socketId
const onlineUsers = new Map();

module.exports = (io) => {
  io.on("connection", async (socket) => {
    const userId = socket.user._id.toString();

    console.log(`🟢 ${socket.user.name} connected`);

    // MARK USER ONLINE
    onlineUsers.set(userId, socket.id);

    // Send currently online users to this user
    socket.emit(
      "onlineUsers",
      Array.from(onlineUsers.keys())
    );

    // Notify everyone that this user is online
    io.emit("userOnline", { userId });

    // SEND CHAT HISTORY (GLOBAL)
    try {
      const messages = await Message.find().sort({ createdAt: 1 });
      socket.emit("chatHistory", messages);
    } catch (err) {
      console.log("❌ Error fetching messages:", err);
    }

    // GLOBAL MESSAGE
    // socket.on("sendMessage", async (data) => {
    //   try {
    //     const newMessage = new Message({
    //       username: socket.user.name,
    //       message: data.message,
    //     });

    //     await newMessage.save();

    //     io.emit("receiveMessage", {
    //       username: socket.user.name,
    //       message: data.message,
    //     });
    //   } catch (err) {
    //     console.log("❌ Error saving message:", err);
    //   }
    // });

    // PRIVATE MESSAGE
    socket.on("privateMessage", async (data) => {
      try {
        const { receiverId, message, messageType = "text" } = data;
        const senderId = socket.user._id.toString();

        if (!message || message.trim() === "") return;

        const newMessage = new Message({
          senderId,
          receiverId,
          message,
          messageType,
        });

        await newMessage.save();

        const messagePayload = {
          senderId,
          receiverId,
          message,
          messageType,
        };

        // ✅ Emit to receiver
        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit("privateMessage", messagePayload);
        }

        // ✅ ALSO emit back to sender
        socket.emit("privateMessage", messagePayload);

      } catch (err) {
        console.log("❌ Error sending private message:", err);
      }
    });

    socket.on("joinGroup", (groupId) => {
      socket.join(groupId);
      console.log(
        `${socket.user.name} joined group ${groupId}`
      );
    });

    socket.on("groupMessage", async (data) => {
      const { groupId, message } = data;

      const newMessage = new Message({
        senderId: socket.user._id,
        groupId,
        message,
        messageType: "text",
      });

      await newMessage.save();

      io.to(groupId).emit("groupMessage", {
        senderId: socket.user._id,
        groupId,
        message,
      });
    });


    // DISCONNECT → MARK OFFLINE
    socket.on("disconnect", () => {
      console.log(`🔴 ${socket.user.name} disconnected`);

      onlineUsers.delete(userId);

      // Notify everyone
      io.emit("userOffline", { userId });
    });
  });
};
