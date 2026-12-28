const express = require("express");
const controller = require("../controllers/poojaGuides.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

const publicRouter = express.Router();
publicRouter.get("/pooja-guides/:id", controller.getPublic);

const adminRouter = express.Router();
adminRouter.get("/pooja-guides", requireAuth, controller.list);
// Before /:id, or these would be read as ids.
adminRouter.get("/pooja-guides/bhajans", requireAuth, controller.bhajans);
adminRouter.post("/pooja-guides/auto-run", requireAuth, controller.autoRun);
adminRouter.post("/pooja-guides/generate", requireAuth, controller.generate);
adminRouter.post("/pooja-guides", requireAuth, controller.create);
adminRouter.get("/pooja-guides/:id", requireAuth, controller.get);
adminRouter.put("/pooja-guides/:id", requireAuth, controller.update);
adminRouter.delete("/pooja-guides/:id", requireAuth, controller.remove);

module.exports = { publicRouter, adminRouter };
