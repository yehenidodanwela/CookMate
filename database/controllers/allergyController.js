const Allergy = require("../models/Allergy");

// GET all allergies
exports.getAllAllergies = async (req, res) => {
  try {
    const allergies = await Allergy.find().sort({ allergy_name: 1 });
    return res.status(200).json(allergies);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// CREATE allergy
exports.createAllergy = async (req, res) => {
  try {
    const { allergy_name } = req.body;

    if (!allergy_name) {
      return res.status(400).json({ message: "allergy_name is required" });
    }

    const created = await Allergy.create({ allergy_name });
    return res.status(201).json(created);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// DELETE allergy
exports.deleteAllergy = async (req, res) => {
  try {
    const deleted = await Allergy.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Allergy not found" });
    }

    return res.status(200).json({ message: "Allergy deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};