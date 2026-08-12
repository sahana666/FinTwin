const express = require("express");

const {
  createGoal,
  getGoals,
  getGoalById,
  updateGoal,
  deleteGoal,
} = require("../controllers/goalController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.post("/", createGoal);

router.get("/", getGoals);

router.get("/:id", getGoalById);

router.put("/:id", updateGoal);

router.delete("/:id", deleteGoal);

module.exports = router;