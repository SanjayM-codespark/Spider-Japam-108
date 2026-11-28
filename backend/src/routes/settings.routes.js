const express = require("express");
const settingsController = require("../controllers/settings.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

// Admin settings, mounted under /api/admin. Both read and write need an admin
// token because the response includes credentials (SMTP, Razorpay).
const router = express.Router();

router.get("/settings", requireAuth, settingsController.getSettings);
router.put("/settings", requireAuth, settingsController.updateSettings);

module.exports = router;
