const multer = require('multer');
const ApiError = require('../utils/ApiError');
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const allowed = /^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm|quicktime)|application\/(pdf))$/;
    cb(allowed.test(file.mimetype) ? null : new Error('Upload JPG, PNG, WebP, GIF, MP4, WebM, MOV or PDF.'), allowed.test(file.mimetype));
  },
});
module.exports = (req, res, next) => upload.single('media')(req, res, err => {
  if (!err) return next();
  const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Media must be 25 MB or smaller.' : err.message;
  next(new ApiError(400, msg));
});
