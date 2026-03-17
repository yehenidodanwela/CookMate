const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const dotenv = require("dotenv");
dotenv.config({ path: ".env" });
//later added 
const path = require("path");
dotenv.config({ path: path.join(__dirname, ".env") });

connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// route modules
const allergyRoutes = require("./routes/allergyRoutes");
const cuisineRoutes = require("./routes/cuisineRoutes");
const ingredientRoutes = require("./routes/ingredientRoutes");
const mealtypeRoutes = require("./routes/mealtypeRoutes");
const preferenceRoutes = require("./routes/preferenceRoutes");

// mount routes
app.use("/api/allergies", allergyRoutes);
app.use("/api/cuisines", cuisineRoutes);
app.use("/api/ingredients", ingredientRoutes);
app.use("/api/mealtypes", mealtypeRoutes);
app.use("/api/preferences", preferenceRoutes);

// heartbeat route
app.get('/', (req, res) => {
  res.send('<h1>✅ COOKMATE Backend is Running!</h1><p>Database connection is active.</p>');
});

// use PORT from environment (fallback to 5000)
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));