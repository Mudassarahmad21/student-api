// controllers/studentcontrollers.js
const Student = require("../models/student");
const asyncWrapper = require("../middleware/asyncWrapper");
const { createCustomError } = require("../middleware/customError");
const {
  getAllStudents,
  getStudentById,
  getStudentCount,
  createStudent,
  updateStudent,
  deleteStudent,
} = require("../services/serviceStudent");

//  Get All students with search + pagination
exports.getStudents = asyncWrapper(async (req, res) => {
  const { name, page = 1, limit = 10 } = req.query;

  let query = {};
  if (name) query.name = { $regex: name, $options: "i" };

  const skip = (page - 1) * limit;
  const students = await getAllStudents(query, skip, Number(limit));

  res.json({
    success: true,
    total: students.length,
    data: students,
  });
});

//  Get single student by ID
exports.getStudentById = asyncWrapper(async (req, res, next) => {
  const { id } = req.params;
  const student = await getStudentById(id);

  if (!student) {
    return next(createCustomError("Student not found", 404));
  }
  res.json({ success: true, data: student });
});

//  Count students
exports.getStudentCount = asyncWrapper(async (req, res) => {
  const count = await getStudentCount();
  res.json({ success: true, count });
});

//  Add student
exports.addStudent = asyncWrapper(async (req, res, next) => {
  const newStudent = await createStudent(req.body);
  res.status(201).json({
    success: true,
    message: "Student added successfully",
    data: newStudent,
  });
});

//  Update student
exports.updateStudent = asyncWrapper(async (req, res, next) => {
  const { id } = req.params;
  const updated = await updateStudent(id, req.body);

  if (!updated) {
    return next(createCustomError("Student not found", 404));
  }

  res.json({
    success: true,
    message: "Student updated successfully",
    data: updated,
  });
});

//  Delete student
exports.deleteStudent = asyncWrapper(async (req, res, next) => {
  const { id } = req.params;
  const deleted = await deleteStudent(id);

  if (!deleted) {
    return next(createCustomError("Student not found", 404));
  }

  res.json({
    success: true,
    message: "Student deleted successfully",
  });
});

//  Search students by name + age range
exports.searchStudents = asyncWrapper(async (req, res) => {
  const { name, minAge, maxAge } = req.query;

  let filter = {};
  if (name) filter.name = { $regex: name, $options: "i" };
  if (minAge) filter.age = { ...filter.age, $gte: Number(minAge) };
  if (maxAge) filter.age = { ...filter.age, $lte: Number(maxAge) };

  const result = await Student.find(filter);

  res.json({
    success: true,
    total: result.length,
    data: result,
  });
});
