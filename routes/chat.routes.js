const express = require("express");
const Message = require("../models/Message");

const router = express.Router();

// GET chat history between two users
router.get("/:userId/:receiverId", async (req, res) => {
  const { userId, receiverId } = req.params;

  try {
    const messages = await Message.find({
      $or: [
        { senderId: userId, receiverId: receiverId },
        { senderId: receiverId, receiverId: userId },
      ],
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Failed to load chat history" });
  }
});

// router.get("/:receiverId", async (req, res) => {
//   const userId = req.user._id.toString(); // ✅ from token
//   const { receiverId } = req.params;

//   try {
//     const messages = await Message.find({
//       $or: [
//         { senderId: userId, receiverId },
//         { senderId: receiverId, receiverId: userId },
//       ],
//     }).sort({ createdAt: 1 });

//     res.json(messages);
//   } catch (err) {
//     res
//       .status(500)
//       .json({ message: "Failed to load chat history" });
//   }
// });

module.exports = router;
