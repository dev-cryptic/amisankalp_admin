const Campaign = require("../models/Campaign");
const Donation = require("../models/Donation");
const ApiError = require("../utils/ApiError");
const { CATEGORIES } = require("../config/constants");
const { uploadImage, deleteImage } = require("./image.service");

const notFound = () => new ApiError(404, "Campaign not found.");

exports.listPublic = (category) => {
  const filter = { isPublished: true };
  if (typeof category === "string" && CATEGORIES.includes(category)) filter.category = category;
  return Campaign.find(filter).sort({ createdAt: -1 });
};

exports.listAll = () => Campaign.find().sort({ createdAt: -1 });

exports.getPublic = async (id) => {
  const c = await Campaign.findOne({ _id: id, isPublished: true });
  if (!c) throw notFound();
  return c;
};

// `file` is the multer file (in memory) or undefined. Upload happens only AFTER validation passed.
exports.create = async (data, file) => {
  const img = file ? await uploadImage(file.buffer) : null;
  try {
    return await Campaign.create({ ...data, ...(img && { image: img.url, imagePublicId: img.publicId }) });
  } catch (err) {
    if (img) await deleteImage(img.publicId); // DB save failed -> don't leave an orphan in Cloudinary
    throw err;
  }
};

exports.update = async (id, data, file) => {
  const c = await Campaign.findById(id);
  if (!c) throw notFound();

  const img = file ? await uploadImage(file.buffer) : null;
  const oldPublicId = c.imagePublicId;
  Object.assign(c, data);
  if (img) { c.image = img.url; c.imagePublicId = img.publicId; }

  try {
    await c.save();
  } catch (err) {
    if (img) await deleteImage(img.publicId);
    throw err;
  }
  if (img) await deleteImage(oldPublicId); // only after the new image is safely saved
  return c;
};

exports.remove = async (id) => {
  const c = await Campaign.findByIdAndDelete(id);
  if (!c) throw notFound();
  await deleteImage(c.imagePublicId);
};

// Cash / bank transfer received outside the website
exports.addOfflineDonation = async (id, { amount, name }) => {
  const c = await Campaign.findByIdAndUpdate(id, { $inc: { raised: amount, donorCount: 1 } }, { new: true });
  if (!c) throw notFound();
  await Donation.create({ campaign: c._id, campaignName: c.name, amount, name, method: "offline", status: "paid" });
  return c;
};
