const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async (socket, next) => {
  try {
    console.log("🔌 Socket connection attempt");

    const token = socket.handshake.auth?.token;

    if (!token) {
      console.warn("❌ Socket auth failed: Token missing");
      return next(new Error("Authentication error: Token missing"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("🔓 Token decoded:", decoded);

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      console.warn("❌ Socket auth failed: User not found");
      return next(new Error("Authentication error: User not found"));
    }

    socket.user = user;
    console.log("✅ Socket authenticated for user:", user._id.toString());

    next();
  } catch (err) {
    console.error("🔥 Socket auth error:", err.message);
    return next(new Error("Authentication error: Invalid token"));
  }
};
