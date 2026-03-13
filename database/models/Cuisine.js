const mongoose = require('mongoose');

const CuisineSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }
});

// IMPORTANT: Use module.exports = mongoose.model
module.exports = mongoose.model('Cuisine', CuisineSchema);