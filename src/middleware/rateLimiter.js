const rateLimit = require("express-rate-limit");

const base = { windowMs: 15 * 60 * 1000, standardHeaders: true, legacyHeaders: false };

// Stops someone hammering the order endpoint (each call creates a Razorpay order)
exports.paymentLimiter = rateLimit({ ...base, limit: 30, message: { error: "Too many attempts. Please try again later." } });

// Counts only FAILED admin requests, so a wrong key can't be brute-forced
exports.adminLimiter = rateLimit({ ...base, limit: 20, skipSuccessfulRequests: true, message: { error: "Too many failed attempts. Try again later." } });
