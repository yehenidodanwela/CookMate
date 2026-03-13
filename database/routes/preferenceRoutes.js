const express = require("express");
const router = express.Router();

const preferenceController = require("../controllers/preferenceController");

router.get("/", preferenceController.getAllPreferences);
router.post("/", preferenceController.createPreference);
router.delete("/:id", preferenceController.deletePreference);

module.exports = router;