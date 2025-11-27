const { createCustomError } = require("./customError");

const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(createCustomError("Access denied", 403));
    }
    next();
  };
};

module.exports = allowRoles;
