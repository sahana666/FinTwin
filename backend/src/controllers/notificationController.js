const Notification = require("../models/Notification");
const FinancialProfile = require("../models/FinancialProfile");
const Transaction = require("../models/Transaction");
const Asset = require("../models/Asset");
const Liability = require("../models/Liability");
const Goal = require("../models/Goal");

const generateNotifications = async (
  userId
) => {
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
    }).lean(),

    Asset.find({
      userId,
    }).lean(),

    Liability.find({
      userId,
    }).lean(),

    Goal.find({
      userId,
      status: {
        $ne: "cancelled",
      },
    }).lean(),
  ]);

  if (!profile) {
    return;
  }

  /*
   * ---------------------------------------
   * MONTHLY CASH FLOW
   * ---------------------------------------
   */

  const monthlyIncome =
    Number(
      profile.monthlyIncome || 0
    ) +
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
   * ---------------------------------------
   * DEBT
   * ---------------------------------------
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

  const debtToIncome =
    monthlyIncome > 0
      ? (monthlyDebtPayments /
          monthlyIncome) *
        100
      : 0;

  /*
   * ---------------------------------------
   * SAVINGS / EMERGENCY FUND
   * ---------------------------------------
   */

  const currentSavings =
    Number(
      profile.currentSavings || 0
    );

  const emergencyFundTarget =
    Number(
      profile.emergencyFundTarget || 0
    );

  const emergencyMonths =
    monthlyExpenses > 0
      ? currentSavings /
        monthlyExpenses
      : 0;

  /*
   * ---------------------------------------
   * FINANCIAL HEALTH
   * ---------------------------------------
   */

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
    financialHealth =
      "needs_attention";
  }

  /*
   * ---------------------------------------
   * 1. FINANCIAL HEALTH
   * ---------------------------------------
   */

  if (
    financialHealth === "at_risk"
  ) {
    await createNotification({
      userId,
      type: "financial_health",
      severity: "critical",
      title:
        "Financial health needs attention",
      message:
        "Your current financial position indicates that some areas need immediate attention.",
      fingerprint:
        `health:${financialHealth}`,
      metadata: {
        financialHealth,
        debtToIncome,
        monthlySurplus,
      },
    });
  } else if (
    financialHealth ===
    "needs_attention"
  ) {
    await createNotification({
      userId,
      type: "financial_health",
      severity: "attention",
      title:
        "Review your financial health",
      message:
        "Your financial health could be improved. Review your savings buffer and debt position.",
      fingerprint:
        `health:${financialHealth}`,
      metadata: {
        financialHealth,
        debtToIncome,
        emergencyMonths,
      },
    });
  }

  /*
   * ---------------------------------------
   * 2. NEGATIVE CASH FLOW
   * ---------------------------------------
   */

  if (monthlySurplus < 0) {
    await createNotification({
      userId,
      type: "cash_flow",
      severity: "critical",
      title:
        "Monthly expenses exceed income",
      message:
        `Your reported monthly expenses are ₹${Math.abs(
          monthlySurplus
        ).toLocaleString(
          "en-IN"
        )} higher than your income.`,
      fingerprint:
        `cash-flow:negative:${Math.round(
          Math.abs(monthlySurplus)
        )}`,
      metadata: {
        monthlyIncome,
        monthlyExpenses,
        monthlySurplus,
      },
    });
  }

  /*
   * ---------------------------------------
   * 3. POSITIVE CASH FLOW
   * ---------------------------------------
   */

  if (
    monthlySurplus > 0 &&
    savingsRate >= 20
  ) {
    await createNotification({
      userId,
      type: "cash_flow",
      severity: "positive",
      title:
        "Healthy monthly cash flow",
      message:
        `You have ₹${monthlySurplus.toLocaleString(
          "en-IN"
        )} available after reported monthly expenses, with a ${Math.round(
          savingsRate
        )}% savings rate.`,
      fingerprint:
        `cash-flow:positive:${Math.round(
          monthlySurplus
        )}:${Math.round(
          savingsRate
        )}`,
      metadata: {
        monthlyIncome,
        monthlyExpenses,
        monthlySurplus,
        savingsRate,
      },
    });
  }

  /*
   * ---------------------------------------
   * 4. EMERGENCY FUND
   * ---------------------------------------
   */

  if (
    emergencyFundTarget > 0
  ) {
    const emergencyProgress =
      Math.min(
        (currentSavings /
          emergencyFundTarget) *
          100,
        100
      );

    if (
      emergencyProgress < 100
    ) {
      await createNotification({
        userId,
        type: "emergency_fund",
        severity:
          emergencyMonths < 3
            ? "attention"
            : "info",
        title:
          "Emergency fund is progressing",
        message:
          `Your emergency fund is ${Math.round(
            emergencyProgress
          )}% complete. ₹${Math.max(
            emergencyFundTarget -
              currentSavings,
            0
          ).toLocaleString(
            "en-IN"
          )} remains to reach your target.`,
        fingerprint:
          `emergency:${Math.round(
            emergencyProgress
          )}`,
        metadata: {
          currentSavings,
          emergencyFundTarget,
          emergencyProgress,
          emergencyMonths,
        },
      });
    } else {
      await createNotification({
        userId,
        type: "emergency_fund",
        severity: "positive",
        title:
          "Emergency fund target reached",
        message:
          "Congratulations. You have reached your emergency fund target.",
        fingerprint:
          "emergency:complete",
        metadata: {
          currentSavings,
          emergencyFundTarget,
        },
      });
    }
  }

  /*
   * ---------------------------------------
   * 5. DEBT
   * ---------------------------------------
   */

  if (
    totalLiabilities > 0
  ) {
    await createNotification({
      userId,
      type: "debt",
      severity:
        debtToIncome > 40
          ? "critical"
          : "attention",
      title:
        "Outstanding liabilities",
      message:
        `You currently have ₹${totalLiabilities.toLocaleString(
          "en-IN"
        )} in outstanding liabilities.`,
      fingerprint:
        `debt:${Math.round(
          totalLiabilities
        )}`,
      metadata: {
        totalLiabilities,
        monthlyDebtPayments,
        debtToIncome,
      },
    });
  }

  /*
   * ---------------------------------------
   * 6. GOALS
   * ---------------------------------------
   */

  for (const goal of goals) {
    const current =
      Number(
        goal.currentAmount || 0
      );

    const target =
      Number(
        goal.targetAmount || 0
      );

    if (target <= 0) {
      continue;
    }

    const progress =
      Math.min(
        (current / target) *
          100,
        100
      );

    if (progress >= 100) {
      await createNotification({
        userId,
        type: "goal",
        severity: "positive",
        title:
          `${goal.name} completed`,
        message:
          `You have reached your target of ₹${target.toLocaleString(
            "en-IN"
          )}.`,
        fingerprint:
          `goal:${goal._id}:complete`,
        metadata: {
          goalId: goal._id,
          progress,
        },
      });
    } else if (
      progress >= 50
    ) {
      await createNotification({
        userId,
        type: "goal",
        severity: "positive",
        title:
          `${goal.name} is progressing`,
        message:
          `You have reached ${Math.round(
            progress
          )}% of your goal.`,
        fingerprint:
          `goal:${goal._id}:${Math.floor(
            progress / 10
          ) * 10}`,
        metadata: {
          goalId: goal._id,
          progress,
        },
      });
    }
  }
};

/*
 * ---------------------------------------
 * CREATE NOTIFICATION SAFELY
 * ---------------------------------------
 */

const createNotification = async ({
  userId,
  type,
  severity,
  title,
  message,
  fingerprint,
  metadata = {},
}) => {
  try {
    await Notification.create({
      userId,
      type,
      severity,
      title,
      message,
      fingerprint,
      metadata,
    });
  } catch (error) {
    /*
     * Duplicate fingerprint is expected when
     * the same financial state already exists.
     */
    if (
      error.code !== 11000
    ) {
      throw error;
    }
  }
};

/*
 * ---------------------------------------
 * GET NOTIFICATIONS
 * ---------------------------------------
 */

const getNotifications = async (
  req,
  res,
  next
) => {
  try {
    const userId =
      req.user.id;

    /*
     * Generate notifications from
     * the user's current financial state.
     */
    await generateNotifications(
      userId
    );

    const notifications =
  await Notification.find({
    userId,
    dismissed: false,
  })
        .sort({
          createdAt: -1,
        })
        .limit(50)
        .lean();

    const unreadCount =
      notifications.filter(
        (notification) =>
          !notification.read
      ).length;

    return res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      data: notifications,
    });
  } catch (error) {
    next(error);
  }
};

/*
 * ---------------------------------------
 * MARK ONE AS READ
 * ---------------------------------------
 */

const markNotificationRead =
  async (req, res, next) => {
    try {
      const notification =
        await Notification.findOneAndUpdate(
          {
            _id: req.params.id,
            userId: req.user.id,
          },
          {
            $set: {
              read: true,
            },
          },
          {
            new: true,
          }
        ).lean();

      if (!notification) {
        return res.status(404).json({
          success: false,
          message:
            "Notification not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  };

/*
 * ---------------------------------------
 * MARK ALL AS READ
 * ---------------------------------------
 */

const markAllNotificationsRead =
  async (req, res, next) => {
    try {
      await Notification.updateMany(
        {
          userId: req.user.id,
          read: false,
        },
        {
          $set: {
            read: true,
          },
        }
      );

      return res.status(200).json({
        success: true,
        message:
          "All notifications marked as read",
      });
    } catch (error) {
      next(error);
    }
  };

/*
 * ---------------------------------------
 * DELETE ONE
 * ---------------------------------------
 */

const deleteNotification =
  async (req, res, next) => {
    try {
      const notification =
  await Notification.findOneAndUpdate(
    {
      _id: req.params.id,
      userId: req.user.id,
    },
    {
      $set: {
        dismissed: true,
        read: true,
      },
    },
    {
      new: true,
    }
  );

      if (!notification) {
        return res.status(404).json({
          success: false,
          message:
            "Notification not found",
        });
      }

      return res.status(200).json({
        success: true,
        message:
          "Notification deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  };

/*
 * ---------------------------------------
 * DELETE ALL
 * ---------------------------------------
 */

const deleteAllNotifications =
  async (req, res, next) => {
    try {
      await Notification.updateMany(
  {
    userId: req.user.id,
    dismissed: false,
  },
  {
    $set: {
      dismissed: true,
      read: true,
    },
  }
);

      return res.status(200).json({
        success: true,
        message:
          "All notifications deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  };

module.exports = {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  deleteAllNotifications,
};