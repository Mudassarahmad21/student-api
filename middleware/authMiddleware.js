const jwt = require("jsonwebtoken");
const User = require("../models/userStudent");
const { createCustomError } = require("./customError");

const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return next(createCustomError("No token provided", 401));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
    next(); // ✅ important
  } catch (err) {
    return next(createCustomError("Invalid token", 401));
  }
};

module.exports = authMiddleware;
