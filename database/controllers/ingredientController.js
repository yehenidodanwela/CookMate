const Ingredient = require("../models/Ingredient");

// GET all ingredients
exports.getAllIngredients = async (req, res) => {
  try {
    const ingredients = await Ingredient.find().sort({ name: 1 });
    return res.status(200).json(ingredients);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// CREATE ingredient
exports.createIngredient = async (req, res) => {
  try {
    const { name, category, origin, parentIngredient } = req.body;

    // required fields according to schema
    if (!name || !category || !origin) {
      return res.status(400).json({ message: "name, category and origin are required" });
    }

    const payload = { name, category, origin };
    if (parentIngredient) payload.parentIngredient = parentIngredient;

    const created = await Ingredient.create(payload);
    return res.status(201).json(created);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// DELETE ingredient
exports.deleteIngredient = async (req, res) => {
  try {
    const deleted = await Ingredient.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Ingredient not found" });
    }

    return res.status(200).json({ message: "Ingredient deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};