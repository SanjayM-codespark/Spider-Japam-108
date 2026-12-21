const express = require("express");
const usersController = require("../controllers/users.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/users", requireAuth, usersController.listUsers);
router.get("/users/deleted", requireAuth, usersController.listDeletedUsers);
router.get("/users/count", requireAuth, usersController.getUserCount);
router.get("/users/:id", requireAuth, usersController.getUser);
router.put("/users/:id", requireAuth, usersController.updateUser);
router.delete("/users/:id", requireAuth, usersController.deleteUser);
router.put("/users/:id/restore", requireAuth, usersController.restoreUser);

router.get("/devices", requireAuth, require("../controllers/devices.controller").listGuestDevices);
router.post("/devices/:id/remind", requireAuth, require("../controllers/devices.controller").remindDevice);

module.exports = router;
