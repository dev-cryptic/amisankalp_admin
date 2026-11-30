const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");
const { MAX_DONATION } = require("../config/constants");

const fail = (msg) => { throw new ApiError(400, msg); };

exports.validateCreateOrder = (req, res, next) => {
  const { campaignId, amount, name = "", email = "" } = req.body;
  if (typeof campaignId !== "string" || !mongoose.isValidObjectId(campaignId)) fail("Invalid campaign.");
  const amt = Number(amount);
  if (!Number.isFinite(amt) || amt < 1 || amt > MAX_DONATION) fail(`Enter an amount between ₹1 and ₹${MAX_DONATION.toLocaleString("en-IN")}.`);
  if (email && !/^\S+@\S+\.\S+$/.test(String(email))) fail("Enter a valid email address.");
  req.data = { campaignId, amount: amt, name: String(name).trim().slice(0, 100), email: String(email).trim().slice(0, 150) };
  next();
};

exports.validateVerify = (req, res, next) => {
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body;
  if (![orderId, paymentId, signature].every((v) => typeof v === "string" && v)) fail("Missing payment details.");
  req.data = { orderId, paymentId, signature };
  next();
};
