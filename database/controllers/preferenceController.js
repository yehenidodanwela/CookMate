const Preference = require("../models/Preference");

// GET all preferences
exports.getAllPreferences = async (req, res) => {
  try {
    const preferences = await Preference.find().sort({ name: 1 });
    return res.status(200).json(preferences);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// CREATE preference
exports.createPreference = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "name is required" });
    }

    const created = await Preference.create({ name });
    return res.status(201).json(created);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// DELETE preference
exports.deletePreference = async (req, res) => {
  try {
    const deleted = await Preference.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Preference not found" });
    }

    return res.status(200).json({ message: "Preference deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};