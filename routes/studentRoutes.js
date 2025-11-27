const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const checkRole = require("../middleware/checkRole");
const validateStudent = require("../middleware/validateStudent");
const {
  getStudents,
  getStudentById,
  getStudentCount,
  addStudent,
  updateStudent,
  deleteStudent,
  searchStudents,
} = require("../controllers/studentcontrollers");

// Public routes
router.get("/count", getStudentCount);

// Authenticated routes
router.get("/", authMiddleware, getStudents);
router.get("/search", authMiddleware, searchStudents);
router.get("/:id", authMiddleware, getStudentById);

// Admin-only routes
router.post("/", authMiddleware, checkRole("admin"), validateStudent, addStudent);
router.put("/:id", authMiddleware, checkRole("admin"), validateStudent, updateStudent);
router.delete("/:id", authMiddleware, checkRole("admin"), deleteStudent);

module.exports = router;
