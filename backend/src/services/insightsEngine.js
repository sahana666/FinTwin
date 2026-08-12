const calculatePercentage = (value, total) => {
  if (!total || total <= 0) {
    return 0;
  }

  return (value / total) * 100;
};

const calculateMonthlySurplus = (profile) => {
  const income =
    Number(profile?.monthlyIncome || 0) +
    Number(profile?.otherMonthlyIncome || 0);

  const expenses =
    Number(profile?.monthlyFixedExpenses || 0) +
    Number(profile?.monthlyVariableExpenses || 0);

  return income - expenses;
};

const createInsight = ({
  type,
  severity,
  title,
  message,
  value = null,
  metadata = {},
}) => {
  return {
    type,
    severity,
    title,
    message,
    value,
    metadata,
  };
};

const generateInsights = ({
  profile,
  transactions = [],
  assets = [],
  liabilities = [],
  goals = [],
}) => {
  const insights = [];

  /*
   * --------------------------------------------------
   * 1. Emergency Fund
   * --------------------------------------------------
   */

  const currentSavings = Number(
    profile?.currentSavings || 0
  );

  const emergencyFundTarget = Number(
    profile?.emergencyFundTarget || 0
  );

  if (emergencyFundTarget > 0) {
    const emergencyProgress =
      calculatePercentage(
        currentSavings,
        emergencyFundTarget
      );

    if (emergencyProgress < 50) {
      insights.push(
        createInsight({
          type: "emergency_fund",
          severity: "warning",
          title:
            "Emergency fund needs attention",
          message: `Your emergency fund is ${emergencyProgress.toFixed(
            0
          )}% of your target. Consider prioritizing your cash reserve before increasing discretionary spending.`,
          value: currentSavings,
          metadata: {
            currentSavings,
            target: emergencyFundTarget,
            progress: emergencyProgress,
            gap:
              emergencyFundTarget -
              currentSavings,
          },
        })
      );
    } else if (
      emergencyProgress < 100
    ) {
      insights.push(
        createInsight({
          type: "emergency_fund",
          severity: "info",
          title:
            "Emergency fund is progressing",
          message: `You have reached ${emergencyProgress.toFixed(
            0
          )}% of your emergency fund target.`,
          value: currentSavings,
          metadata: {
            currentSavings,
            target: emergencyFundTarget,
            progress: emergencyProgress,
            gap:
              emergencyFundTarget -
              currentSavings,
          },
        })
      );
    } else {
      insights.push(
        createInsight({
          type: "emergency_fund",
          severity: "success",
          title:
            "Emergency fund target reached",
          message:
            "Your current savings have reached your emergency fund target.",
          value: currentSavings,
          metadata: {
            currentSavings,
            target: emergencyFundTarget,
            progress: 100,
            gap: 0,
          },
        })
      );
    }
  }

  /*
   * --------------------------------------------------
   * 2. Monthly Cash Flow
   * --------------------------------------------------
   */

  const monthlyIncome =
    Number(profile?.monthlyIncome || 0) +
    Number(profile?.otherMonthlyIncome || 0);

  const monthlyExpenses =
    Number(profile?.monthlyFixedExpenses || 0) +
    Number(profile?.monthlyVariableExpenses || 0);

  const monthlySurplus =
    monthlyIncome - monthlyExpenses;

  if (monthlyIncome > 0) {
    const savingsRate =
      calculatePercentage(
        monthlySurplus,
        monthlyIncome
      );

    if (monthlySurplus < 0) {
      insights.push(
        createInsight({
          type: "cash_flow",
          severity: "critical",
          title:
            "Monthly cash flow is negative",
          message:
            "Your current monthly expenses exceed your reported income. Reducing recurring expenses or increasing income should be a priority.",
          value: monthlySurplus,
          metadata: {
            income: monthlyIncome,
            expenses: monthlyExpenses,
            surplus: monthlySurplus,
            savingsRate,
          },
        })
      );
    } else if (savingsRate < 10) {
      insights.push(
        createInsight({
          type: "cash_flow",
          severity: "warning",
          title:
            "Monthly savings rate is low",
          message: `Your current monthly surplus represents approximately ${savingsRate.toFixed(
            0
          )}% of your income.`,
          value: monthlySurplus,
          metadata: {
            income: monthlyIncome,
            expenses: monthlyExpenses,
            surplus: monthlySurplus,
            savingsRate,
          },
        })
      );
    } else {
      insights.push(
        createInsight({
          type: "cash_flow",
          severity: "success",
          title:
            "Positive monthly cash flow",
          message: `You currently have approximately ${formatCurrency(
            monthlySurplus
          )} available after reported monthly expenses.`,
          value: monthlySurplus,
          metadata: {
            income: monthlyIncome,
            expenses: monthlyExpenses,
            surplus: monthlySurplus,
            savingsRate,
          },
        })
      );
    }
  }

  /*
   * --------------------------------------------------
   * 3. Assets vs Liabilities
   * --------------------------------------------------
   */

  const totalAssets = assets.reduce(
  (sum, asset) =>
    sum + Number(asset.currentValue || 0),
  0
);

  const totalLiabilities =
    liabilities.reduce(
      (sum, liability) =>
        sum +
        Number(
          liability.outstandingAmount ||
            liability.currentBalance ||
            liability.amount ||
            0
        ),
      0
    );



const netWorth =
  currentSavings +
  totalAssets -
  totalLiabilities;

  if (
    totalLiabilities > 0 &&
    totalAssets > 0
  ) {
    const liabilityRatio =
      calculatePercentage(
        totalLiabilities,
        totalAssets
      );

    if (liabilityRatio >= 70) {
      insights.push(
        createInsight({
          type: "debt",
          severity: "warning",
          title:
            "Liabilities are high relative to assets",
          message: `Your reported liabilities are approximately ${liabilityRatio.toFixed(
            0
          )}% of your reported assets.`,
          value: totalLiabilities,
          metadata: {
            totalAssets,
            totalLiabilities,
            netWorth,
            liabilityRatio,
          },
        })
      );
    } else {
      insights.push(
        createInsight({
          type: "net_worth",
          severity: "success",
          title:
            "Assets currently exceed liabilities",
          message:
            "Your reported assets are greater than your reported liabilities.",
          value: netWorth,
          metadata: {
            totalAssets,
            totalLiabilities,
            netWorth,
          },
        })
      );
    }
  }

  /*
   * --------------------------------------------------
   * 4. Goals
   * --------------------------------------------------
   */

  goals.forEach((goal) => {
    const target =
      Number(goal.targetAmount || 0);

    const current =
      Number(goal.currentAmount || 0);

    if (target <= 0) {
      return;
    }

    const progress =
      calculatePercentage(
        current,
        target
      );

    if (progress >= 100) {
      insights.push(
        createInsight({
          type: "goal",
          severity: "success",
          title: `${goal.name} is complete`,
          message:
            "This financial goal has reached or exceeded its target amount.",
          value: current,
          metadata: {
            goalId: goal._id,
            progress: 100,
            target,
            current,
          },
        })
      );
    } else if (progress < 25) {
      insights.push(
        createInsight({
          type: "goal",
          severity: "info",
          title: `${goal.name} needs momentum`,
          message: `This goal is currently ${progress.toFixed(
            0
          )}% funded.`,
          value: current,
          metadata: {
            goalId: goal._id,
            progress,
            target,
            current,
            remaining:
              target - current,
          },
        })
      );
    }
  });

  /*
   * --------------------------------------------------
   * 5. Monthly Goal Contributions
   * --------------------------------------------------
   */

  const totalGoalContributions =
    goals.reduce(
      (sum, goal) =>
        sum +
        Number(
          goal.monthlyContribution || 0
        ),
      0
    );

  if (
    totalGoalContributions > 0 &&
    monthlySurplus >= 0
  ) {
    if (
      totalGoalContributions >
      monthlySurplus
    ) {
      insights.push(
        createInsight({
          type: "goal_contribution",
          severity: "warning",
          title:
            "Goal contributions exceed your monthly surplus",
          message:
            "Your planned monthly goal contributions are higher than your current reported monthly surplus.",
          value:
            totalGoalContributions,
          metadata: {
            monthlySurplus,
            plannedContributions:
              totalGoalContributions,
            difference:
              totalGoalContributions -
              monthlySurplus,
          },
        })
      );
    } else {
      insights.push(
        createInsight({
          type: "goal_contribution",
          severity: "success",
          title:
            "Goal contributions fit your cash flow",
          message:
            "Your current monthly surplus can support your planned goal contributions.",
          value:
            totalGoalContributions,
          metadata: {
            monthlySurplus,
            plannedContributions:
              totalGoalContributions,
            remainingSurplus:
              monthlySurplus -
              totalGoalContributions,
          },
        })
      );
    }
  }

  /*
   * --------------------------------------------------
   * 6. Transaction Activity
   * --------------------------------------------------
   */

  if (transactions.length === 0) {
    insights.push(
      createInsight({
        type: "transactions",
        severity: "info",
        title:
          "Start tracking transactions",
        message:
          "Add your income and expenses to make FinTwin's financial analysis more accurate.",
        value: 0,
        metadata: {
          transactionCount: 0,
        },
      })
    );
  }

  /*
   * --------------------------------------------------
   * Sort by severity
   * --------------------------------------------------
   */

  const severityOrder = {
    critical: 1,
    warning: 2,
    info: 3,
    success: 4,
  };

  insights.sort(
    (a, b) =>
      severityOrder[a.severity] -
      severityOrder[b.severity]
  );

  return {
    insights,
    summary: {
      insightCount: insights.length,
      criticalCount:
        insights.filter(
          (item) =>
            item.severity ===
            "critical"
        ).length,
      warningCount:
        insights.filter(
          (item) =>
            item.severity ===
            "warning"
        ).length,
      successCount:
        insights.filter(
          (item) =>
            item.severity ===
            "success"
        ).length,
      monthlyIncome,
      monthlyExpenses,
      monthlySurplus,
      totalAssets,
      totalLiabilities,
      netWorth,
    },
  };
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }
  ).format(Number(value || 0));
};

module.exports = {
  generateInsights,
};