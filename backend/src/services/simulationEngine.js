const MONTHS_PER_YEAR = 12;

/**
 * Round monetary values to two decimal places.
 */
const roundCurrency = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

/**
 * Keep a value inside a defined range.
 */
const clamp = (value, min, max) =>
  Math.min(Math.max(value, min), max);

/**
 * Convert an annual percentage growth rate
 * into an equivalent monthly compound rate.
 */
const getMonthlyRate = (annualRate) =>
  Math.pow(1 + annualRate / 100, 1 / MONTHS_PER_YEAR) - 1;

/**
 * Calculate total income from transactions.
 */
const getMonthlyIncome = (transactions) =>
  transactions
    .filter((transaction) => transaction.type === "income")
    .reduce(
      (total, transaction) => total + Number(transaction.amount || 0),
      0
    );

/**
 * Calculate total expenses from transactions.
 */
const getMonthlyExpenses = (transactions) =>
  transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce(
      (total, transaction) => total + Number(transaction.amount || 0),
      0
    );

/**
 * Calculate total current asset value.
 */
const getTotalAssetValue = (assets) =>
  assets.reduce(
    (total, asset) => total + Number(asset.currentValue || 0),
    0
  );

/**
 * Calculate total outstanding liabilities.
 */
const getTotalLiabilityValue = (liabilities) =>
  liabilities.reduce(
    (total, liability) =>
      total + Number(liability.remainingAmount || 0),
    0
  );

/**
 * Calculate goal progress percentage.
 */
const getGoalProgress = (goal) => {
  if (!goal.targetAmount || goal.targetAmount <= 0) {
    return 0;
  }

  return clamp(
    (Number(goal.currentAmount || 0) /
      Number(goal.targetAmount)) *
      100,
    0,
    100
  );
};

/**
 * Calculate how much needs to be contributed each month
 * to reach a goal by its target date.
 */
const getGoalMonthlyRequirement = (goal, currentDate) => {
  const remainingAmount = Math.max(
    Number(goal.targetAmount || 0) -
      Number(goal.currentAmount || 0),
    0
  );

  if (remainingAmount === 0) {
    return 0;
  }

  const targetDate = new Date(goal.targetDate);
  const startDate = new Date(currentDate);

  const monthsRemaining =
    (targetDate.getFullYear() - startDate.getFullYear()) * 12 +
    (targetDate.getMonth() - startDate.getMonth());

  if (monthsRemaining <= 0) {
    return remainingAmount;
  }

  return remainingAmount / monthsRemaining;
};

/**
 * Determine which scenario changes are active during
 * a particular simulation month.
 */
const getScenarioChangesForMonth = (changes, month) =>
  changes.filter((change) => {
    const startMonth = Number(change.startMonth || 1);
    const durationMonths = Number(
      change.durationMonths || 1
    );

    const endMonth =
      startMonth + durationMonths - 1;

    return month >= startMonth && month <= endMonth;
  });

/**
 * Apply scenario changes to the base financial state.
 */
const applyScenarioChanges = ({
  baseIncome,
  baseExpenses,
  changes,
  month,
}) => {
  let income = Number(baseIncome || 0);
  let expenses = Number(baseExpenses || 0);

  let oneTimeExpenses = 0;
  let investmentContributions = 0;
  let debtPayments = 0;

  const activeChanges =
    getScenarioChangesForMonth(changes, month);

  for (const change of activeChanges) {
    const amount = Number(change.amount || 0);

    const percentage =
      change.percentageChange === null ||
      change.percentageChange === undefined
        ? null
        : Number(change.percentageChange);

    switch (change.type) {
      case "income_change": {
        if (percentage !== null) {
          income += income * (percentage / 100);
        } else {
          income += amount;
        }

        break;
      }

      case "expense_change": {
        if (percentage !== null) {
          expenses += expenses * (percentage / 100);
        } else {
          expenses += amount;
        }

        break;
      }

      case "one_time_expense": {
        if (month === Number(change.startMonth || 1)) {
          oneTimeExpenses += amount;
        }

        break;
      }

      case "recurring_expense": {
        expenses += amount;
        break;
      }

      case "investment_contribution": {
        investmentContributions += amount;
        break;
      }

      case "debt_payment": {
        debtPayments += amount;
        break;
      }

      default:
        break;
    }
  }

  return {
    income,
    expenses,
    oneTimeExpenses,
    investmentContributions,
    debtPayments,
  };
};

/**
 * Project asset value for one simulation month.
 */
const projectAssets = ({
  currentAssetValue,
  assets,
  monthlyInvestmentContribution,
}) => {
  const totalAssetValue = Number(currentAssetValue || 0);

  const weightedAnnualGrowth =
    totalAssetValue > 0
      ? assets.reduce(
          (total, asset) =>
            total +
            Number(asset.currentValue || 0) *
              Number(asset.expectedAnnualGrowth || 0),
          0
        ) / totalAssetValue
      : 0;

  const monthlyRate =
    getMonthlyRate(weightedAnnualGrowth);

  const contribution =
    Number(monthlyInvestmentContribution || 0);

  const projectedAssets =
    (totalAssetValue + contribution) *
    (1 + monthlyRate);

  return roundCurrency(projectedAssets);
};

/**
 * Project remaining liability balance for one month.
 */
const projectLiabilities = ({
  liabilities,
  debtPayments,
}) => {
  let totalDebt = getTotalLiabilityValue(liabilities);

  totalDebt = Math.max(
    totalDebt - Number(debtPayments || 0),
    0
  );

  return roundCurrency(totalDebt);
};

/**
 * Calculate a simple financial risk score from 0 to 100.
 *
 * Higher score = higher financial risk.
 */
const calculateRiskScore = ({
  monthlyIncome,
  monthlyExpenses,
  savings,
  liabilities,
}) => {
  const income = Number(monthlyIncome || 0);
  const expenses = Number(monthlyExpenses || 0);
  const currentSavings = Number(savings || 0);

  if (income <= 0) {
    return 100;
  }

  const expenseRatio = expenses / income;

  const monthlyDebtPayment = liabilities.reduce(
    (total, liability) =>
      total + Number(liability.monthlyPayment || 0),
    0
  );

  const debtRatio =
    monthlyDebtPayment / income;

  const totalDebt =
    getTotalLiabilityValue(liabilities);

  const monthlySurplus =
    income - expenses;

  let score = 0;

  // High expense-to-income ratio
  if (expenseRatio > 0.8) {
    score += 30;
  } else if (expenseRatio > 0.6) {
    score += 15;
  }

  // High monthly debt burden
  if (debtRatio > 0.4) {
    score += 30;
  } else if (debtRatio > 0.2) {
    score += 15;
  }

  // Negative cash flow
  if (monthlySurplus <= 0) {
    score += 25;
  }

  // Less than approximately three months
  // of expenses in savings
  if (
    currentSavings <
    expenses * 3
  ) {
    score += 15;
  }

  // Debt significantly exceeds savings
  if (
    totalDebt >
    currentSavings * 2
  ) {
    score += 10;
  }

  return clamp(Math.round(score), 0, 100);
};

/**
 * Convert numerical risk score into a readable level.
 */
const getRiskLevel = (score) => {
  if (score >= 70) {
    return "high";
  }

  if (score >= 40) {
    return "moderate";
  }

  return "low";
};

/**
 * Main FinTwin financial simulation engine.
 *
 * IMPORTANT:
 * This function does NOT modify the user's real
 * financial records.
 *
 * It creates a simulated future from the supplied
 * financial state and scenario changes.
 */
const simulateFinancialFuture = ({
  profile,
  transactions = [],
  assets = [],
  liabilities = [],
  goals = [],
  scenarioChanges = [],
  simulationMonths = 12,
  startDate = new Date(),
}) => {
  if (!profile) {
    throw new Error(
      "Financial profile is required"
    );
  }

  if (
    !Number.isInteger(simulationMonths) ||
    simulationMonths < 1 ||
    simulationMonths > 120
  ) {
    throw new Error(
      "Simulation period must be between 1 and 120 months"
    );
  }

  const profileIncome =
    Number(profile.monthlyIncome || 0) +
    Number(profile.otherMonthlyIncome || 0);

  const profileExpenses =
    Number(profile.monthlyFixedExpenses || 0) +
    Number(profile.monthlyVariableExpenses || 0);

  const transactionIncome =
    getMonthlyIncome(transactions);

  const transactionExpenses =
    getMonthlyExpenses(transactions);

  /*
   * If transactions are available, use them as the
   * primary monthly cash-flow source.
   *
   * Otherwise use the financial profile baseline.
   */
  const effectiveIncome =
    transactionIncome > 0
      ? transactionIncome
      : profileIncome;

  const effectiveExpenses =
    transactionExpenses > 0
      ? transactionExpenses
      : profileExpenses;

  let savings =
    Number(profile.currentSavings || 0);

  const existingMonthlyDebtPayments =
  liabilities.reduce(
    (total, liability) =>
      total +
      Number(liability.monthlyPayment || 0),
    0
  );
   const monthlyResults = [];

let currentDate = new Date(startDate);

let projectedAssetValue =
  getTotalAssetValue(assets);

  for (
    let month = 1;
    month <= simulationMonths;
    month += 1
  ) {
    const changes = applyScenarioChanges({
  baseIncome: effectiveIncome,
  baseExpenses: effectiveExpenses,
  changes: scenarioChanges,
  month,
});

changes.debtPayments +=
  existingMonthlyDebtPayments;

    const totalOutflow =
      changes.expenses +
      changes.oneTimeExpenses +
      changes.investmentContributions +
      changes.debtPayments;

    const monthlyNetCashFlow =
      changes.income - totalOutflow;

    savings += monthlyNetCashFlow;

    /*
     * Savings should never be presented as negative
     * cash reserves.
     *
     * If spending exceeds available savings,
     * we preserve the negative value internally
     * because it is important for detecting a
     * financial shortfall.
     */
    projectedAssetValue =
  projectAssets({
    currentAssetValue:
      projectedAssetValue,
    assets,
    monthlyInvestmentContribution:
      changes.investmentContributions,
  });

const projectedAssets =
  projectedAssetValue;

    const projectedLiabilities =
      projectLiabilities({
        liabilities,
        debtPayments:
          changes.debtPayments,
      });

    const netWorth =
      savings +
      projectedAssets -
      projectedLiabilities;

    const riskScore =
      calculateRiskScore({
        monthlyIncome:
          changes.income,
        monthlyExpenses:
          totalOutflow,
        savings,
        liabilities,
      });

    monthlyResults.push({
      month,

      date: new Date(currentDate),

      income: roundCurrency(
        changes.income
      ),

      expenses: roundCurrency(
        changes.expenses
      ),

      oneTimeExpenses: roundCurrency(
        changes.oneTimeExpenses
      ),

      investmentContributions:
        roundCurrency(
          changes.investmentContributions
        ),

      debtPayments: roundCurrency(
        changes.debtPayments
      ),

      netCashFlow:
        roundCurrency(
          monthlyNetCashFlow
        ),

      endingSavings:
        roundCurrency(savings),

      projectedAssets,

      projectedLiabilities,

      netWorth:
        roundCurrency(netWorth),

      riskScore,

      riskLevel:
        getRiskLevel(riskScore),
    });

    currentDate.setMonth(
      currentDate.getMonth() + 1
    );
  }

  const finalMonth =
    monthlyResults[
      monthlyResults.length - 1
    ];

  const goalImpact = goals.map(
    (goal) => {
      const requiredMonthlyContribution =
        getGoalMonthlyRequirement(
          goal,
          startDate
        );

      /*
       * Use the projected positive monthly
       * cash flow as an approximate contribution
       * capacity.
       */
      const projectedMonthlyCapacity =
        Math.max(
          finalMonth.netCashFlow,
          0
        );

      const remainingGoalAmount =
        Math.max(
          Number(goal.targetAmount || 0) -
            Number(goal.currentAmount || 0),
          0
        );

      const estimatedMonthsToGoal =
        projectedMonthlyCapacity > 0
          ? Math.ceil(
              remainingGoalAmount /
                projectedMonthlyCapacity
            )
          : null;

      return {
        goalId: goal._id,

        name: goal.name,

        targetAmount:
          Number(goal.targetAmount || 0),

        currentAmount:
          Number(goal.currentAmount || 0),

        progressPercentage:
          roundCurrency(
            getGoalProgress(goal)
          ),

        requiredMonthlyContribution:
          roundCurrency(
            requiredMonthlyContribution
          ),

        estimatedMonthsToGoal,
      };
    }
  );

  return {
    startingState: {
      savings: roundCurrency(
        profile.currentSavings || 0
      ),

      monthlyIncome:
        roundCurrency(effectiveIncome),

      monthlyExpenses:
        roundCurrency(effectiveExpenses),

      totalAssets:
        roundCurrency(
          getTotalAssetValue(assets)
        ),

      totalLiabilities:
        roundCurrency(
          getTotalLiabilityValue(
            liabilities
          )
        ),
    },

    monthlyResults,

    endingState: {
      savings:
        finalMonth.endingSavings,

      assets:
        finalMonth.projectedAssets,

      liabilities:
        finalMonth.projectedLiabilities,

      netWorth:
        finalMonth.netWorth,
    },

    goalImpact,

    riskAssessment: {
      score:
        finalMonth.riskScore,

      level:
        finalMonth.riskLevel,
    },

    summary: {
      simulationMonths,

      totalNetCashFlow:
        roundCurrency(
          monthlyResults.reduce(
            (total, result) =>
              total +
              result.netCashFlow,
            0
          )
        ),

      startingSavings:
        roundCurrency(
          profile.currentSavings || 0
        ),

      endingSavings:
        finalMonth.endingSavings,

      savingsChange:
        roundCurrency(
          finalMonth.endingSavings -
            Number(
              profile.currentSavings || 0
            )
        ),
    },
  };
};

module.exports = {
  simulateFinancialFuture,
};