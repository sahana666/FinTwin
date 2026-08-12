const express = require("express");

const {
  getProfile,
  createProfile,
  updateProfile,
} = require("../controllers/profileController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/", getProfile);

router.post("/", createProfile);

router.put("/", updateProfile);

module.exports = router;