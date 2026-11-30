const router = require("express").Router();
const ctrl = require("../controllers/payment.controller");
const { paymentLimiter } = require("../middleware/rateLimiter");
const { validateCreateOrder, validateVerify } = require("../validators/payment.validator");

router.post("/create-order", paymentLimiter, validateCreateOrder, ctrl.createOrder);
router.post("/verify", validateVerify, ctrl.verify);
// The webhook itself is mounted in app.js (needs the raw body, before express.json)

module.exports = router;
