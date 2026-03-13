const express = require("express");
const router = express.Router();

const mealtypeController = require("../controllers/mealtypeController");

router.get("/", mealtypeController.getAllMealTypes);
router.post("/", mealtypeController.createMealType);
router.delete("/:id", mealtypeController.deleteMealType);

module.exports = router;