const express = require("express");
const router = express.Router();

const cuisineController = require("../controllers/cuisineController");

router.get("/", cuisineController.getAllCuisines);
router.post("/", cuisineController.createCuisine);
router.delete("/:id", cuisineController.deleteCuisine);

module.exports = router;