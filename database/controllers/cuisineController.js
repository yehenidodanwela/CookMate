const Cuisine = require("../models/Cuisine");

// GET all cuisines
exports.getAllCuisines = async (req, res) => {
  try {
    const cuisines = await Cuisine.find().sort({ name: 1 });
    return res.status(200).json(cuisines);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// CREATE cuisine
exports.createCuisine = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "name is required" });
    }

    const created = await Cuisine.create({ name });
    return res.status(201).json(created);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// DELETE cuisine
exports.deleteCuisine = async (req, res) => {
  try {
    const deleted = await Cuisine.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Cuisine not found" });
    }

    return res.status(200).json({ message: "Cuisine deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};