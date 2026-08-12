const Liability = require("../models/Liability");

const createLiability = async (req, res, next) => {
  try {
    const liability = await Liability.create({
      ...req.body,
      userId: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Liability created successfully",
      data: liability,
    });
  } catch (error) {
    next(error);
  }
};

const getLiabilities = async (req, res, next) => {
  try {
    const liabilities = await Liability.find({
      userId: req.user.id,
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: liabilities.length,
      data: liabilities,
    });
  } catch (error) {
    next(error);
  }
};

const getLiabilityById = async (req, res, next) => {
  try {
    const liability = await Liability.findOne({
      _id: req.params.id,
      userId: req.user.id,
    }).lean();

    if (!liability) {
      return res.status(404).json({
        success: false,
        message: "Liability not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: liability,
    });
  } catch (error) {
    next(error);
  }
};

const updateLiability = async (req, res, next) => {
  try {
    const liability =
      await Liability.findOneAndUpdate(
        {
          _id: req.params.id,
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

    if (!liability) {
      return res.status(404).json({
        success: false,
        message: "Liability not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Liability updated successfully",
      data: liability,
    });
  } catch (error) {
    next(error);
  }
};

const deleteLiability = async (req, res, next) => {
  try {
    const liability =
      await Liability.findOneAndDelete({
        _id: req.params.id,
        userId: req.user.id,
      });

    if (!liability) {
      return res.status(404).json({
        success: false,
        message: "Liability not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Liability deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createLiability,
  getLiabilities,
  getLiabilityById,
  updateLiability,
  deleteLiability,
};