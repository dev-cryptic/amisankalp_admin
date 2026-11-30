const svc = require("../services/payment.service");
const asyncHandler = require("../utils/asyncHandler");

exports.createOrder = asyncHandler(async (req, res) => res.json(await svc.createOrder(req.data)));

exports.verify = asyncHandler(async (req, res) => {
  const campaign = await svc.verifyPayment(req.data);
  res.json({ status: "successful", campaign });
});

// req.body is a raw Buffer here (see app.js)
exports.webhook = asyncHandler(async (req, res) => {
  await svc.handleWebhook(req.body, req.get("x-razorpay-signature"));
  res.json({ ok: true });
});
