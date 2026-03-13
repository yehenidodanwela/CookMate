const mongoose = require("mongoose");

const ingredientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  parentIngredient: {
    type: String,
    default: null
  },
  origin: {
    type: String,
    required: true
  }
});

module.exports = mongoose.model("Ingredient", ingredientSchema);
