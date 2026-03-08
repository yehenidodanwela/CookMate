const express = require("express");
const connectDB = require("./config/db");
const dotenv = require("dotenv");
dotenv.config({ path: ".env" });

connectDB();

const app = express();
app.use(express.json());

