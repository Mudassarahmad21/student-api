const mongoose = require("mongoose");
require("dotenv").config();

async function connectDb() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log(" MongoDB Connected Successfully");
  } catch (err) {
    console.error(" Database connection failed", err);
    process.exit(1);
  }
}

module.exports = connectDb;
