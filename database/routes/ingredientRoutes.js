const express = require("express");
const router = express.Router();

const ingredientController = require("../controllers/ingredientController");

// GET all ingredients
router.get("/", ingredientController.getAllIngredients);

// CREATE ingredient
router.post("/", ingredientController.createIngredient);

// DELETE ingredient
router.delete("/:id", ingredientController.deleteIngredient);

module.exports = router;
