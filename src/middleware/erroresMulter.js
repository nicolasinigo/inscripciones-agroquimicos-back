const multer = require("multer");

const manejarErrorMulter = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      message: err.message,
      code: err.code,
    });
  }

  if (err) {
    return res.status(500).json({
      message: err.message,
    });
  }

  next();
};

module.exports = manejarErrorMulter;
