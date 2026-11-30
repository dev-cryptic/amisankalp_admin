const cloudinary = require("../config/cloudinary");
const { CLOUDINARY_FOLDER } = require("../config/constants");
const ApiError = require("../utils/ApiError");

/** Uploads an image buffer. Resized on upload (max 1200px wide) so storage stays small. */
exports.uploadImage = (buffer) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: CLOUDINARY_FOLDER,
          resource_type: "image",
          transformation: [{ width: 1200, crop: "limit" }, { quality: "auto", fetch_format: "auto" }],
        },
        (err, result) => {
          if (err) {
            console.error("Cloudinary upload failed:", err);
            return reject(new ApiError(502, "Image upload failed. Please try again."));
          }
          resolve({ url: result.secure_url, publicId: result.public_id });
        }
      )
      .end(buffer);
  });

/** Best-effort delete. A failure here should never break the request. */
exports.deleteImage = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { invalidate: true });
  } catch (err) {
    console.error("Cloudinary delete failed:", publicId, err.message);
  }
};
