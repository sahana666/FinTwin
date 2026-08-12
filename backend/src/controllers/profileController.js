const FinancialProfile = require("../models/FinancialProfile");

const getProfile = async (req, res, next) => {
  try {
    const profile = await FinancialProfile.findOne({
      userId: req.user.id,
    }).lean();

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Financial profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

const createProfile = async (req, res, next) => {
  try {
    const existingProfile =
      await FinancialProfile.findOne({
        userId: req.user.id,
      });

    if (existingProfile) {
      return res.status(409).json({
        success: false,
        message:
          "Financial profile already exists",
      });
    }

    const profile =
      await FinancialProfile.create({
        ...req.body,
        userId: req.user.id,
      });

    return res.status(201).json({
      success: true,
      message:
        "Financial profile created successfully",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const profile =
      await FinancialProfile.findOneAndUpdate(
        {
          userId: req.user.id,
        },
        {
          $set: req.body,
        },
        {
          new: true,
          runValidators: true,
        }
      ).lean();

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Financial profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Financial profile updated successfully",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  createProfile,
  updateProfile,
};