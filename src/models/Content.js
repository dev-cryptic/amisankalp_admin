const mongoose = require('mongoose');
const contentSchema = new mongoose.Schema({
  type: { type: String, enum: ['blog','video','photo','impact-story','resource'], required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  body: { type: String, default: '', maxlength: 50000 },
  category: { type: String, default: '' },
  mediaUrl: { type: String, default: '' },
  mediaPublicId: { type: String, default: '' },
  mediaType: { type: String, enum: ['image','video','document','none'], default: 'none' },
  linkUrl: { type: String, default: '' },
  publishedAt: { type: Date, default: Date.now },
  isPublished: { type: Boolean, default: false },
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true });
contentSchema.index({ type: 1, isPublished: 1, publishedAt: -1 });
module.exports = mongoose.model('Content', contentSchema);
