const multer = require("multer");
const ApiError = require("../utils/ApiError");

const upload = multer({
  storage: multer.memoryStorage(), // nothing is written to disk; the service streams it to Cloudinary
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = /^image\/(jpeg|png|webp)$/.test(file.mimetype);
    cb(ok ? null : new Error("Only JPG, PNG or WebP images are allowed."), ok);
  },
});

// Single optional "image" field; upload problems become clean 400 errors
module.exports = (req, res, next) =>
  upload.single("image")(req, res, (err) =>
    err ? next(new ApiError(400, err.code === "LIMIT_FILE_SIZE" ? "Image must be under 3 MB." : err.message)) : next()
  );
