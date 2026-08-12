const express = require("express");

const {
  simulateScenario,
  getScenarios,
  getScenarioById,
  deleteScenario,
} = require("../controllers/scenarioController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.post("/simulate", simulateScenario);

router.get("/", getScenarios);

router.get("/:id", getScenarioById);

router.delete("/:id", deleteScenario);

module.exports = router;