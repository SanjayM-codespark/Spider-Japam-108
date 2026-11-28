const express = require("express");
const settingsController = require("../controllers/settings.controller");

// Public settings, mounted at /api/settings. Returns only the app name and
// store links; no credentials.
const router = express.Router();

router.get("/settings", settingsController.getPublicSettings);

module.exports = router;
