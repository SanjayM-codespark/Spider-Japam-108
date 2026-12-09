const express = require("express");
const sacredLibraryController = require("../controllers/sacredLibrary.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/library-contents", requireAuth, sacredLibraryController.createContent);
router.get("/library-contents", requireAuth, sacredLibraryController.listContents);
// Before the :id route, or "filters" would be read as an id.
router.get("/library-contents/filters", requireAuth, sacredLibraryController.getContentFilters);
router.get("/library-contents/:id", requireAuth, sacredLibraryController.getContent);
router.put("/library-contents/:id", requireAuth, sacredLibraryController.updateContent);
router.delete("/library-contents/:id", requireAuth, sacredLibraryController.deleteContent);

module.exports = router;
