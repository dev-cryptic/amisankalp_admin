const mongoose = require("mongoose");
const { CATEGORIES } = require("../config/constants");

const campaignSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 70 },
    description: { type: String, default: "", trim: true, maxlength: 600 },
    category: { type: String, required: true, enum: CATEGORIES, index: true },
    location: { type: String, default: "", trim: true, maxlength: 100 },
    goal: { type: Number, required: true, min: 1 },   // fund limit in ₹
    raised: { type: Number, default: 0, min: 0 },     // total raised in ₹ (online + offline)
    donorCount: { type: Number, default: 0, min: 0 },
    endDate: { type: Date, default: null },
    image: { type: String, default: "" },             // Cloudinary secure URL
    imagePublicId: { type: String, default: "" },     // Cloudinary id, needed to replace/delete the image
    isPublished: { type: Boolean, default: true, index: true }, // false = hidden from website
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

campaignSchema.index({ createdAt: -1 });

// Computed, never stored, so they can't go out of sync
campaignSchema.virtual("percent").get(function () {
  return Math.min(100, Math.round((this.raised / this.goal) * 100));
});
campaignSchema.virtual("status").get(function () {
  if (this.raised >= this.goal) return "completed";
  if (this.endDate && this.endDate < new Date()) return "ended";
  return "active"; // only "active" campaigns accept donations
});

module.exports = mongoose.model("Campaign", campaignSchema);
