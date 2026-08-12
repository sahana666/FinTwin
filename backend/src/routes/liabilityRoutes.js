const express = require("express");

const {
  createLiability,
  getLiabilities,
  getLiabilityById,
  updateLiability,
  deleteLiability,
} = require("../controllers/liabilityController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.post("/", createLiability);

router.get("/", getLiabilities);

router.get("/:id", getLiabilityById);

router.put("/:id", updateLiability);

router.delete("/:id", deleteLiability);

module.exports = router;