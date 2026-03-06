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

    // Check if MONGO_URI exists in your .env file
    
    try {
    // Check if MONGO_URI exists in your .env file
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in your .env file");
    }

    // Connect to MongoDB Atlas
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB Atlas... 🚀");

    // Define the files and their corresponding models
    const fileList = [
      { name: 'allergies.json', model: Allergy },
      { name: 'ingredients.json', model: Ingredient },
      { name: 'cuisine.json', model: Cuisine },
      { name: 'mealType.json', model: MealType },
      { name: 'preference.json', model: Preference }
    ];

    // Helper to get the absolute path to the data folder
    const getDataPath = (file) => path.join(__dirname, 'data', file);

    // 2. Loop through each file and import data
    for (const fileObj of fileList) {
      try {
        const filePath = getDataPath(fileObj.name);
        
        // Check if file exists before reading
        if (!fs.existsSync(filePath)) {
          console.warn(`⚠️ Warning: ${fileObj.name} not found in /data folder. Skipping...`);
          continue;
        }

        const rawData = fs.readFileSync(filePath, 'utf-8');
        
        // This is usually where "Unexpected end of JSON input" happens
        const parsedData = JSON.parse(rawData); 

        // Wipe the collection before inserting fresh data
        await fileObj.model.deleteMany({});
        
        // Insert the JSON array into MongoDB
        await fileObj.model.insertMany(parsedData);
        
        console.log(`✅ ${fileObj.name} Seeded Successfully`);
      } catch (jsonErr) {
        // If one file fails, this tells you exactly which one
        console.error(`\n❌ ERROR in file: ${fileObj.name}`);
        console.error(`Details: ${jsonErr.message}`);
        console.error(`Action: Check if ${fileObj.name} is empty or has a missing bracket/comma.\n`);
        throw jsonErr; 
      }
    }

    console.log("\n✨ All data imported successfully. Database is ready!");
    process.exit(0);
  } catch (err) {
    console.error("\n❌ Fatal Error during seeding:", err.message);
    process.exit(1);
  }
  
};

