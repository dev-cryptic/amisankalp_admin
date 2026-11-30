const router = require("express").Router();

router.get("/health", (req, res) => res.json({ ok: true, uptime: process.uptime() }));
router.use("/campaigns", require("./campaign.routes"));
router.use("/campaign-payments", require("./payment.routes"));
// router.use("/payments", require("./legacyPayment.routes"));   // <- mount your existing universal-donate routes here

module.exports = router;
