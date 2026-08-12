const FinancialProfile = require("../models/FinancialProfile");
const Transaction = require("../models/Transaction");
const Asset = require("../models/Asset");
const Liability = require("../models/Liability");
const Goal = require("../models/Goal");

const getDashboard = async (req, res, next) => {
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
      })
        .sort({ currentValue: -1 })
        .lean(),

      Liability.find({
        userId,
      })
        .sort({ remainingAmount: -1 })
        .lean(),

      Goal.find({
        userId,
        status: {
          $ne: "cancelled",
        },
      })
        .sort({
          priority: -1,
          targetDate: 1,
        })
        .lean(),
    ]);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message:
          "Financial profile not found",
      });
    }

    /*
     * -------------------------------
     * ASSET CALCULATIONS
     * -------------------------------
     */

    const totalAssets = assets.reduce(
      (total, asset) =>
        total +
        Number(asset.currentValue || 0),
      0
    );

    /*
     * -------------------------------
     * LIABILITY CALCULATIONS
     * -------------------------------
     */

    const totalLiabilities =
      liabilities.reduce(
        (total, liability) =>
          total +
          Number(
            liability.remainingAmount || 0
          ),
        0
      );

    const monthlyDebtPayments =
      liabilities.reduce(
        (total, liability) =>
          total +
          Number(
            liability.monthlyPayment || 0
          ),
        0
      );

    /*
     * -------------------------------
     * TRANSACTION CALCULATIONS
     * -------------------------------
     */

    const totalIncome =
      transactions
        .filter(
          (transaction) =>
            transaction.type === "income"
        )
        .reduce(
          (total, transaction) =>
            total +
            Number(transaction.amount || 0),
          0
        );

    const totalExpenses =
      transactions
        .filter(
          (transaction) =>
            transaction.type === "expense"
        )
        .reduce(
          (total, transaction) =>
            total +
            Number(transaction.amount || 0),
          0
        );

    /*
     * -------------------------------
     * MONTHLY BASELINE
     * -------------------------------
     */

    const monthlyIncome =
      Number(profile.monthlyIncome || 0) +
      Number(
        profile.otherMonthlyIncome || 0
      );

    const monthlyExpenses =
      Number(
        profile.monthlyFixedExpenses || 0
      ) +
      Number(
        profile.monthlyVariableExpenses || 0
      );

    const monthlySurplus =
      monthlyIncome - monthlyExpenses;

    const savingsRate =
      monthlyIncome > 0
        ? (monthlySurplus /
            monthlyIncome) *
          100
        : 0;

    /*
     * -------------------------------
     * NET WORTH
     * -------------------------------
     */

    const currentSavings =
      Number(profile.currentSavings || 0);

    const netWorth =
      currentSavings +
      totalAssets -
      totalLiabilities;

    /*
     * -------------------------------
     * EMERGENCY FUND
     * -------------------------------
     */

    const emergencyGoal =
      goals.find(
        (goal) =>
          goal.category ===
          "emergency_fund"
      );

    let emergencyFund = null;

    if (emergencyGoal) {
      const current =
        Number(
          emergencyGoal.currentAmount || 0
        );

      const target =
        Number(
          emergencyGoal.targetAmount || 0
        );

      emergencyFund = {
        current,
        target,
        remaining: Math.max(
          target - current,
          0
        ),
        progress:
          target > 0
            ? Math.min(
                (current / target) *
                  100,
                100
              )
            : 0,
      };
    }

    /*
     * -------------------------------
     * EXPENSE BREAKDOWN
     * -------------------------------
     */

    const expenseMap = {};

    transactions
      .filter(
        (transaction) =>
          transaction.type ===
          "expense"
      )
      .forEach((transaction) => {
        const category =
          transaction.category ||
          "Other";

        expenseMap[category] =
          (expenseMap[category] || 0) +
          Number(
            transaction.amount || 0
          );
      });

    const expenseBreakdown =
      Object.entries(expenseMap)
        .map(
          ([category, amount]) => ({
            category,
            amount,
          })
        )
        .sort(
          (a, b) =>
            b.amount - a.amount
        );

    /*
     * -------------------------------
     * ASSET BREAKDOWN
     * -------------------------------
     */

    const assetMap = {};

    assets.forEach((asset) => {
      const type =
        asset.type || "other";

      assetMap[type] =
        (assetMap[type] || 0) +
        Number(
          asset.currentValue || 0
        );
    });

    const assetBreakdown =
      Object.entries(assetMap)
        .map(
          ([type, value]) => ({
            type,
            value,
          })
        )
        .sort(
          (a, b) =>
            b.value - a.value
        );

    /*
     * -------------------------------
     * GOAL PROGRESS
     * -------------------------------
     */

    const goalSummary = goals.map(
      (goal) => {
        const current =
          Number(
            goal.currentAmount || 0
          );

        const target =
          Number(
            goal.targetAmount || 0
          );

        return {
          id: goal._id,
          name: goal.name,
          category: goal.category,
          currentAmount: current,
          targetAmount: target,
          progress:
            target > 0
              ? Math.min(
                  (current /
                    target) *
                    100,
                  100
                )
              : 0,
          targetDate:
            goal.targetDate,
          priority:
            goal.priority,
          status:
            goal.status,
        };
      }
    );

    /*
     * -------------------------------
     * RECENT TRANSACTIONS
     * -------------------------------
     */

    const recentTransactions =
      transactions.slice(0, 10);

    /*
     * -------------------------------
     * FINANCIAL HEALTH INDICATORS
     * -------------------------------
     */

    const emergencyMonths =
      monthlyExpenses > 0
        ? currentSavings /
          monthlyExpenses
        : 0;

    const debtToIncome =
      monthlyIncome > 0
        ? (monthlyDebtPayments /
            monthlyIncome) *
          100
        : 0;

    let financialHealth =
      "healthy";

    if (
      monthlySurplus < 0 ||
      debtToIncome > 40
    ) {
      financialHealth = "at_risk";
    } else if (
      emergencyMonths < 3 ||
      debtToIncome > 20
    ) {
      financialHealth = "needs_attention";
    }

    return res.status(200).json({
      success: true,

      data: {
        overview: {
          netWorth,
          totalAssets,
          totalLiabilities,
          currentSavings,
        },

        cashFlow: {
          monthlyIncome,
          monthlyExpenses,
          monthlySurplus,
          savingsRate,
        },

        debt: {
          totalLiabilities,
          monthlyPayments:
            monthlyDebtPayments,
          debtToIncome,
        },

        emergencyFund,

        financialHealth: {
          status: financialHealth,
          emergencyMonths,
        },

        expenseBreakdown,

        assetBreakdown,

        goals: goalSummary,

        recentTransactions,

        activity: {
          totalTransactions:
            transactions.length,
          totalRecordedIncome:
            totalIncome,
          totalRecordedExpenses:
            totalExpenses,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard,
};