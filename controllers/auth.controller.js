const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.signup = async (req, res) => {
  try {
    const { name, phone, password } = req.body;

    console.log("📝 SIGNUP ATTEMPT:", req.body);

    if (!name || !phone || !password) {
      return res.status(400).json({
        message: "Name, phone, and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const existingUser = await User.findOne({ phone: phone.trim() });
    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      phone: phone.trim(),
      password: hashedPassword,
    });

    console.log("✅ User created:", user._id.toString());

    res.status(201).json({ message: "Signup successful" });
  } catch (err) {
    console.error("🔥 SIGNUP ERROR:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    console.log("🔐 LOGIN ATTEMPT");
    console.log("📨 Request body:", req.body);

    // 1️⃣ Basic validation
    if (!phone || !password) {
      console.warn("⚠️ Missing phone or password");
      return res.status(400).json({
        message: "Phone and password are required",
      });
    }

    if (password.trim().length === 0) {
      console.warn("⚠️ Empty password provided");
      return res.status(400).json({
        message: "Password cannot be empty",
      });
    }

    // Normalize phone
    const normalizedPhone = phone.trim();

    // 2️⃣ Find user
    const user = await User.findOne({ phone: normalizedPhone });

    if (!user) {
      console.warn("❌ User not found for phone:", normalizedPhone);
      return res.status(400).json({
        message: "User does not exist",
      });
    }

    console.log("✅ User found:", {
      id: user._id.toString(),
      phone: user.phone,
    });

    // 3️⃣ Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    console.log("🔍 Password match result:", isMatch);

    if (!isMatch) {
      console.warn("❌ Wrong password for user:", user._id.toString());
      return res.status(400).json({
        message: "Incorrect password",
      });
    }

    // 4️⃣ Generate token
    if (!process.env.JWT_SECRET) {
      console.error("🚨 JWT_SECRET is missing in environment");
      return res.status(500).json({
        message: "Server configuration error",
      });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    console.log("🎟️ JWT generated for user:", user._id.toString());

    // 5️⃣ Success
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
      },
    });
  } catch (err) {
    console.error("🔥 LOGIN ERROR:", err);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};