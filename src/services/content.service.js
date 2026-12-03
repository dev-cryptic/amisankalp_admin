const cloudinary = require("../config/cloudinary");
const ApiError = require("../utils/ApiError");
const Content = require("../models/Content");

const TYPES = ["blog", "video", "photo", "impact-story", "resource"];

const uploadMedia = (file) => new Promise((resolve, reject) => {
  const resourceType = file.mimetype.startsWith("video/")
    ? "video"
    : file.mimetype === "application/pdf"
      ? "raw"
      : "image";

  cloudinary.uploader.upload_stream({
    folder: `amisankalp/${resourceType === "video" ? "videos" : resourceType === "image" ? "media" : "documents"}`,
    resource_type: resourceType,
    ...(resourceType === "image"
      ? { transformation: [{ width: 1600, crop: "limit" }, { quality: "auto", fetch_format: "auto" }] }
      : {}),
  }, (err, result) => {
    if (err) return reject(new ApiError(502, "Cloudinary upload failed."));
    resolve({
      mediaUrl: result.secure_url,
      mediaPublicId: result.public_id,
      mediaType: resourceType === "raw" ? "document" : resourceType,
    });
  }).end(file.buffer);
});

const removeMedia = async (id) => {
  if (!id) return;
  try {
    await cloudinary.uploader.destroy(id, { resource_type: "video", invalidate: true });
    await cloudinary.uploader.destroy(id, { resource_type: "image", invalidate: true });
    await cloudinary.uploader.destroy(id, { resource_type: "raw", invalidate: true });
  } catch (_) {}
};

exports.list = async (type, admin = false) => {
  if (!TYPES.includes(type)) throw new ApiError(400, "Unknown content type.");
  return Content.find({ type, ...(admin ? {} : { isPublished: true }) })
    .sort({ sortOrder: 1, publishedAt: -1, createdAt: -1 }).lean();
};

exports.create = async (data, file) => {
  if (!TYPES.includes(data.type)) throw new ApiError(400, "Unknown content type.");
  const media = file ? await uploadMedia(file) : {};
  return Content.create({ ...data, ...media });
};

exports.update = async (id, data, file) => {
  const item = await Content.findById(id);
  if (!item) throw new ApiError(404, "Content not found.");
  if (data.type && !TYPES.includes(data.type)) throw new ApiError(400, "Unknown content type.");
  if (file) {
    await removeMedia(item.mediaPublicId);
    Object.assign(data, await uploadMedia(file));
  }
  Object.assign(item, data);
  await item.save();
  return item;
};

exports.remove = async (id) => {
  const item = await Content.findById(id);
  if (!item) throw new ApiError(404, "Content not found.");
  await removeMedia(item.mediaPublicId);
  await item.deleteOne();
};
