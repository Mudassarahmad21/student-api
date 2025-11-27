const Joi = require("joi");

const studentSchema = Joi.object({
  name: Joi.string().min(3).required(),
  age: Joi.number().min(10).max(110).required(),
});

const validateStudent = (req, res, next) => {
  const { error } = studentSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message,
    });
  }
  next();
};

module.exports = validateStudent;
