const express = require("express");
const User = require("../models/User");
const router = express.Router();

// Get all users (except current user)
router.get("/", async (req, res) => {
  try {
    const users = await User.find({}, "name phone");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

module.exports = router;
