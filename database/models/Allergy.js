const mongoose = require("mongoose");

const allergySchema = new mongoose.Schema({
  allergy_name: {
    type: String,
    required: true
  }
});

const Allergy = mongoose.model("Allergy", allergySchema);
module.exports = Allergy;  // <-- MUST be module.exports
