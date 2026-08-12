const FinancialProfile = require("../models/FinancialProfile");
const Transaction = require("../models/Transaction");
const Asset = require("../models/Asset");
const Liability = require("../models/Liability");
const Goal = require("../models/Goal");

const {
  generateInsights,
} = require("../services/insightsEngine");

const getInsights = async (
  req,
  res,
  next
) => {
  try {
    const userId = req.user.id;

    const [
      profile,
      transactions,
      assets,
      liabilities,
      goals,
    ] = await Promise.all([
      FinancialProfile.findOne({
        userId,
      }).lean(),

      Transaction.find({
        userId,
      })
        .sort({ date: -1 })
        .lean(),

      Asset.find({
        userId,
      }).lean(),

      Liability.find({
        userId,
      }).lean(),

      Goal.find({
        userId,
        status: "active",
      }).lean(),
    ]);

    if (!profile) {
      return res.status(400).json({
        success: false,
        message:
          "Please complete your financial profile before viewing insights",
      });
    }

    const result =
      generateInsights({
        profile,
        transactions,
        assets,
        liabilities,
        goals,
      });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInsights,
};