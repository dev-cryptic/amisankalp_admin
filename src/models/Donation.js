const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
  {
    campaign: { type: mongoose.Schema.Types.ObjectId, ref: "Campaign", required: true, index: true },
    campaignName: String, // snapshot, kept even if the campaign is deleted later
    amount: { type: Number, required: true, min: 1 }, // ₹
    name: { type: String, default: "" },
    email: { type: String, default: "" },
    method: { type: String, enum: ["online", "offline"], default: "online" },
    status: { type: String, enum: ["created", "paid", "failed"], default: "created", index: true },
    orderId: { type: String, unique: true, sparse: true },
    paymentId: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Donation", donationSchema);
