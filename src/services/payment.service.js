const crypto = require("crypto");
const razorpay = require("../config/razorpay");
const env = require("../config/env");
const Campaign = require("../models/Campaign");
const Donation = require("../models/Donation");
const ApiError = require("../utils/ApiError");

const hmac = (secret, data) => crypto.createHmac("sha256", secret).update(data).digest("hex");
const safeEqual = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

/**
 * Marks a donation paid and adds it to the campaign total — exactly once.
 * Used by BOTH verify and webhook: whichever arrives first wins, the other is a no-op.
 */
async function markPaid(orderId, paymentId) {
  const donation = await Donation.findOneAndUpdate(
    { orderId, status: { $ne: "paid" } },
    { status: "paid", paymentId },
    { new: true }
  );
  if (donation) {
    return Campaign.findByIdAndUpdate(donation.campaign, { $inc: { raised: donation.amount, donorCount: 1 } }, { new: true });
  }
  const existing = await Donation.findOne({ orderId });
  return existing ? Campaign.findById(existing.campaign) : null;
}

exports.createOrder = async ({ campaignId, amount, name, email }) => {
  const c = await Campaign.findById(campaignId);
  if (!c || !c.isPublished) throw new ApiError(404, "Campaign not found.");
  if (c.status !== "active") throw new ApiError(400, "This campaign is no longer accepting donations.");

  let order;
  try {
    order = await razorpay.orders.create({
      amount: Math.round(amount * 100), // paise
      currency: "INR",
      receipt: `camp_${c._id}`.slice(0, 40),
      notes: { campaignId: String(c._id), campaign: c.name },
    });
  } catch (e) {
    console.error("Razorpay order failed:", e);
    throw new ApiError(502, "Payment service is unavailable. Please try again.");
  }

  await Donation.create({ campaign: c._id, campaignName: c.name, amount, name, email, orderId: order.id });
  return { orderId: order.id, amount: order.amount, currency: order.currency, keyId: env.razorpay.keyId };
};

// We trust the SIGNATURE, never the browser
exports.verifyPayment = async ({ orderId, paymentId, signature }) => {
  if (!safeEqual(hmac(env.razorpay.keySecret, `${orderId}|${paymentId}`), signature)) {
    throw new ApiError(400, "Payment signature mismatch.");
  }
  const campaign = await markPaid(orderId, paymentId);
  if (!campaign) throw new ApiError(404, "Donation not found.");
  return campaign;
};

// Safety net: Razorpay calls this even if the donor closes the tab right after paying
exports.handleWebhook = async (rawBody, signature) => {
  if (!env.razorpay.webhookSecret || !safeEqual(hmac(env.razorpay.webhookSecret, rawBody), signature || "")) {
    throw new ApiError(400, "Invalid webhook signature.");
  }
  const evt = JSON.parse(rawBody.toString());
  if (evt.event === "payment.captured") {
    const p = evt.payload.payment.entity;
    await markPaid(p.order_id, p.id);
  }
};
