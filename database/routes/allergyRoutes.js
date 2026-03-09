const express = require("express");
const router = express.Router();

const allergyController = require("../controllers/allergyController");

router.get("/", allergyController.getAllAllergies);
router.post("/", allergyController.createAllergy);
router.delete("/:id", allergyController.deleteAllergy);

module.exports = router;