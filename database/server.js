const express = require("express");
const connectDB = require("./config/db");
const dotenv = require("dotenv");
dotenv.config({ path: ".env" });

connectDB();

const app = express();
app.use(express.json());

//allergies,ingredients,cuisine,mealtype,preference

const allergyRoutes = require("./routes/allergyRoutes");
const cuisineRoutes = require("./routes/cuisineRoutes");
const ingredientRoutes = require("./routes/ingredientRoutes");
const mealtypeRoutes = require("./routes/mealtypeRoutes");
const preferenceRoutes = require("./routes/preferenceRoutes");


console.log("allergyRoutes:", typeof allergyRoutes);
console.log("cuisineRoutes:", typeof cuisineRoutes);
console.log("ingredientRoutes:", typeof ingredientRoutes);
console.log("mealtypeRoutes:", typeof mealtypeRoutes);
console.log("preferenceRoutes:", typeof preferenceRoutes);








app.use("/api/allergies", allergyRoutes);
app.use("/api/cuisines", cuisineRoutes);
app.use("/api/ingredients", ingredientRoutes);
app.use("/api/mealtypes", mealtypeRoutes);
app.use("/api/preferences", preferenceRoutes);

//app.get("/", (req, res) => {
 // res.send("API running...");
//});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

// Test Route (Heartbeat)
app.get('/', (req, res) => {
  res.send('<h1>✅ COOKMATE Backend is Running!</h1><p>Database connection is active.</p>');
});