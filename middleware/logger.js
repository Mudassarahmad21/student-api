const logger = (req, res, next) => {
  console.log(`Method: ${req.method}, URL: ${req.originalUrl}`);
  next();
};

module.exports = logger;
