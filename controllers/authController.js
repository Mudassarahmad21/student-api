const User = require("../models/userStudent");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendEmail");
const crypto = require("crypto");
const asyncWrapper = require("../middleware/asyncWrapper");
const { createCustomError } = require("../middleware/customError");

exports.register = asyncWrapper(async (req, res, next) => {
  const { name, email, password, role } = req.body;

  const userExist = await User.findOne({ email });
  if (userExist) {
    return next(createCustomError("This email already exists", 400));
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = await User.create({
    name,
    email,
    password: hashedPassword,
    role: role || "user",
  });

  res.status(200).json({
    success: true,
    message: "New user registered successfully",
    id: newUser._id,
  });
});

exports.login = asyncWrapper(async (req, res, next) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    return next(createCustomError("Invalid Email", 401));
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return next(createCustomError("Invalid email or password", 401));
  }

  const token = jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.status(201).json({
    success: true,
    message: "Login successful",
    token,
  });
});

exports.forgotPassword = asyncWrapper(async (req, res, next) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    return next(createCustomError("Email not found", 404));
  }

  const token = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = token;
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
  await user.save();

  const resetLink = `${process.env.CLIENT_URL}/reset-password/${token}`;

  const messageHTML = `
    <h3>Password Reset Request</h3>
    <p>Click the link below to reset your password:</p>
    <a href="${resetLink}">${resetLink}</a>
    <p>This link expires in <strong>10 minutes</strong>.</p>
  `;

  await sendEmail({
    to: user.email,
    subject: "Password Reset Request",
    html: messageHTML,
  });

  res.json({
    success: true,
    message: "Reset link generated",
  });
});

exports.resetPassword = asyncWrapper(async (req, res, next) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return next(createCustomError("Invalid or expired token", 400));
  }

  user.password = await bcrypt.hash(newPassword, 10);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();

  res.json({
    success: true,
    message: "Password reset successfully",
  });
});
