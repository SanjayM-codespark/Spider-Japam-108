const express = require("express");
const notifications = require("../controllers/notifications.controller");
const { requireAuth } = require("../middlewares/auth.middleware");
const { handleImageUpload } = require("../config/uploads");

const router = express.Router();

router.get("/notifications/targets", requireAuth, notifications.listTargets);
router.get("/notifications", requireAuth, notifications.listNotifications);
router.post("/notifications", requireAuth, handleImageUpload, notifications.createNotification);
router.delete("/notifications/:id", requireAuth, notifications.deleteNotification);

module.exports = router;
