const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path'); 

// Import your Models
const Allergy = require('./models/Allergy');
const Ingredient = require('./models/Ingredient');
const Cuisine = require('./models/Cuisine');
const MealType = require('./models/MealType');
const Preference = require('./models/Preference');

// Load environment variables from .env
dotenv.config();


const seedDB = async () => {
  
};

