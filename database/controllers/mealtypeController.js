const MealType = require("../models/MealType");

// GET all meal types
exports.getAllMealTypes = async (req, res) => {
  try {
    const mealTypes = await MealType.find().sort({ name: 1 });
    return res.status(200).json(mealTypes);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// CREATE meal type
exports.createMealType = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "name is required" });
    }

    const created = await MealType.create({ name });
    return res.status(201).json(created);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// DELETE meal type
exports.deleteMealType = async (req, res) => {
  try {
    const deleted = await MealType.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Meal type not found" });
    }

    return res.status(200).json({ message: "Meal type deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};