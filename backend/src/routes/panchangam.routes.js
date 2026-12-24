const express = require("express");
const controller = require("../controllers/panchangam.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

// Public: the app reads the day's Panchangam. Admin: the same day for the admin
// panel, and the festivals an admin adds. Mounted twice, see server.js.
const publicRouter = express.Router();
publicRouter.get("/panchangam", controller.getDay);

const adminRouter = express.Router();
adminRouter.get("/panchangam", requireAuth, controller.getDay);
adminRouter.get("/panchangam/festivals", requireAuth, controller.listFestivals);
adminRouter.post("/panchangam/festivals", requireAuth, controller.createFestival);
adminRouter.put("/panchangam/festivals/:id", requireAuth, controller.updateFestival);
adminRouter.delete("/panchangam/festivals/:id", requireAuth, controller.deleteFestival);

module.exports = { publicRouter, adminRouter };
