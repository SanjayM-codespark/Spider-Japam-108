const express = require("express");
const aiController = require("../controllers/ai.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

// AI helpers for the admin panel, mounted under /api/admin. Admin only: each
// call spends credit on the DeepSeek account.
const router = express.Router();

router.post("/ai/generate-content", requireAuth, aiController.generateContent);

module.exports = router;
