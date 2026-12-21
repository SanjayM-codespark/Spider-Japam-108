const express = require("express");
const devicesController = require("../controllers/devices.controller");
const { requireUserAuth } = require("../middlewares/auth.middleware");

// Mounted at /api. Guests call it without a token; a signed-in app sends its
// token so the device is linked to the account.
const router = express.Router();

router.post(
    "/devices/register",
    (req, res, next) => (req.headers.authorization ? requireUserAuth(req, res, next) : next()),
    devicesController.registerDevice,
);

module.exports = router;
