require("dotenv").config();
const express = require("express");
const connectDb = require("./config/connect");
const studentRoutes = require("./routes/studentRoutes");
const authRoutes = require("./routes/authRoutes");
const logger = require("./middleware/logger");
const { CustomError } = require("./middleware/customError");

const app = express();

// Middleware
app.use(express.json());
app.use(logger);

// Connect DB
connectDb();

// Routes
app.use("/students", studentRoutes);
app.use("/auth", authRoutes);

// Home route
app.get("/", (req, res) => {
  res.send("MongoDB Student API is Live 🚀");
});

// Error Handler
app.use((err, req, res, next) => {
  console.error("Error:", err.message);

  if (err instanceof CustomError) {
    return res.status(err.statusCode).json({ success: false, error: err.message });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ success: false, error: "Invalid ID format" });
  }

  if (err.name === "ValidationError") {
    return res.status(400).json({ success: false, error: err.message });
  }

  res.status(500).json({ success: false, error: "Internal Server Error" });
});

// Start server
app.listen(process.env.PORT, () => {
  console.log(` Server running at http://localhost:${process.env.PORT}`);
});
