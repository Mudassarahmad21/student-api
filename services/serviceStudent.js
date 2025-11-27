const Student = require("../models/student");

async function getAllStudents(query, skip, limit) {
  return Student.find(query).skip(skip).limit(limit);
}

async function getStudentById(id) {
  return Student.findById(id);
}

async function getStudentCount() {
  return Student.countDocuments();
}

async function createStudent(data) {
  const student = new Student(data);
  return student.save();
}

async function updateStudent(id, data) {
  return Student.findByIdAndUpdate(id, data, { new: true });
}

async function deleteStudent(id) {
  return Student.findByIdAndDelete(id);
}

module.exports = {
  getAllStudents,
  getStudentById,
  getStudentCount,
  createStudent,
  updateStudent,
  deleteStudent,
};
