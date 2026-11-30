const router = require("express").Router();
const ctrl = require("../controllers/campaign.controller");
const adminAuth = require("../middleware/adminAuth");
const upload = require("../middleware/upload");
const validateId = require("../middleware/validateId");
const { adminLimiter } = require("../middleware/rateLimiter");
const { validateCreate, validateUpdate, validateOfflineDonation } = require("../validators/campaign.validator");

const admin = [adminLimiter, adminAuth];

// Public (website)
router.get("/", ctrl.listPublic);

// Admin (dashboard)
router.get("/admin/all", admin, ctrl.listAll);
router.post("/", admin, upload, validateCreate, ctrl.create);
router.put("/:id", admin, validateId, upload, validateUpdate, ctrl.update);
router.post("/:id/offline-donation", admin, validateId, validateOfflineDonation, ctrl.addOfflineDonation);
router.delete("/:id", admin, validateId, ctrl.remove);

// Keep last: matches any id
router.get("/:id", validateId, ctrl.getOne);

module.exports = router;
