const MONTHS_PER_YEAR = 12;

const roundCurrency = (value) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const clamp = (value, min, max) =>
  Math.min(Math.max(value, min), max);

const getMonthlyRate = (annualRate) =>
  Math.pow(1 + annualRate / 100, 1 / MONTHS_PER_YEAR) - 1;

const getMonthlyIncome = (transactions) =>
  transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);

const getMonthlyExpenses = (transactions) =>
  transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

const getTotalAssetValue = (assets) =>
  assets.reduce((total, asset) => total + asset.currentValue, 0);

const getTotalLiabilityValue = (liabilities) =>
  liabilities.reduce(
    (total, liability) => total + liability.remainingAmount,
    0
  );

const getGoalProgress = (goal) => {
  if (!goal.targetAmount) return 0;

  return clamp(
    (goal.currentAmount / goal.targetAmount) * 100,
    0,
    100
  );
};

const getGoalMonthlyRequirement = (goal, currentDate) => {
  const remainingAmount = Math.max(
    goal.targetAmount - goal.currentAmount,
    0
  );

  const targetDate = new Date(goal.targetDate);
  const startDate = new Date(currentDate);

  const monthsRemaining =
    (targetDate.getFullYear() - startDate.getFullYear()) * 12 +
    (targetDate.getMonth() - startDate.getMonth());

  if (remainingAmount === 0) return 0;

  if (monthsRemaining <= 0) {
    return remainingAmount;
  }

  return remainingAmount / monthsRemaining;
};

const getScenarioChangesForMonth = (changes, month) =>
  changes.filter((change) => {
    const startMonth = change.startMonth || 1;
    const duration = change.durationMonths || 1;
    const endMonth = startMonth + duration - 1;

    return month >= startMonth && month <= endMonth;
  });

const applyScenarioChanges = ({
  baseIncome,
  baseExpenses,
  changes,
  month,
}) => {
  let income = baseIncome;
  let expenses = baseExpenses;
  let oneTimeExpenses = 0;
  let investmentContributions = 0;
  let debtPayments = 0;

  const activeChanges = getScenarioChangesForMonth(changes, month);

  for (const change of activeChanges) {
    const amount = Number(change.amount) || 0;
    const percentage = Number(change.percentageChange) || 0;

    switch (change.type) {
      case "income_change":
        if (change.percentageChange !== null) {
          income += income * (percentage / 100);
        } else {
          income += amount;
        }
        break;

      case "expense_change":
        if (change.percentageChange !== null) {
          expenses += expenses * (percentage / 100);
        } else {
          expenses += amount;
        }
        break;

      case "one_time_expense":
        if (month === change.startMonth) {
          oneTimeExpenses += amount;
        }
        break;

      case "recurring_expense":
        expenses += amount;
        break;

      case "investment_contribution":
        investmentContributions += amount;
        break;

      case "debt_payment":
        debtPayments += amount;
        break;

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

const projectAssets = ({
  assets,
  monthlyInvestmentContribution,
}) => {
  let projectedAssets = getTotalAssetValue(assets);

  const weightedGrowthRate =
    assets.length > 0
      ? assets.reduce(
          (total, asset) =>
            total + asset.currentValue * asset.expectedAnnualGrowth,
          0
        ) / projectedAssets
      : 0;

  const monthlyRate = getMonthlyRate(weightedGrowthRate);

  projectedAssets += monthlyInvestmentContribution;

  projectedAssets *= 1 + monthlyRate;

  return roundCurrency(projectedAssets);
};

const projectLiabilities = ({
  liabilities,
  debtPayments,
}) => {
  let totalDebt = getTotalLiabilityValue(liabilities);

  totalDebt = Math.max(totalDebt - debtPayments, 0);

  return roundCurrency(totalDebt);
};

const calculateRiskScore = ({
  monthlyIncome,
  monthlyExpenses,
  savings,
  liabilities,
}) => {
  if (monthlyIncome <= 0) return 100;

  const expenseRatio = monthlyExpenses / monthlyIncome;
  const debt = getTotalLiabilityValue(liabilities);

  const monthlyDebtPayment = liabilities.reduce(
    (total, liability) => total + liability.monthlyPayment,
    0
  );

  const debtRatio = monthlyDebtPayment / monthlyIncome;

  const monthlySurplus = monthlyIncome - monthlyExpenses;

  let score = 0;

  if (expenseRatio > 0.8) score += 30;
  else if (expenseRatio > 0.6) score += 15;

  if (debtRatio > 0.4) score += 30;
  else if (debtRatio > 0.2) score += 15;

  if (monthlySurplus <= 0) score += 25;

  if (savings < monthlyExpenses * 3) score += 15;

  if (debt > savings * 2) score += 10;

  return clamp(Math.round(score), 0, 100);
};

const getRiskLevel = (score) => {
  if (score >= 70) return "high";
  if (score >= 40) return "moderate";
  return "low";
};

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
    throw new Error("Financial profile is required");
  }

  if (simulationMonths < 1 || simulationMonths > 120) {
    throw new Error("Simulation period must be between 1 and 120 months");
  }

  const baseIncome =
    Number(profile.monthlyIncome || 0) +
    Number(profile.otherMonthlyIncome || 0);

  const transactionIncome = getMonthlyIncome(transactions);
  const transactionExpenses = getMonthlyExpenses(transactions);

  const effectiveIncome =
    transactionIncome > 0 ? transactionIncome : baseIncome;

  const effectiveExpenses =
    transactionExpenses > 0
      ? transactionExpenses
      : Number(profile.monthlyFixedExpenses || 0) +
        Number(profile.monthlyVariableExpenses || 0);

  let savings = Number(profile.currentSavings || 0);

  const monthlyResults = [];

  let currentDate = new Date(startDate);

  for (let month = 1; month <= simulationMonths; month += 1) {
    const changes = applyScenarioChanges({
      baseIncome: effectiveIncome,
      baseExpenses: effectiveExpenses,
      changes: scenarioChanges,
      month,
    });

    const totalOutflow =
      changes.expenses +
      changes.oneTimeExpenses +
      changes.investmentContributions +
      changes.debtPayments;

    const monthlyNetCashFlow =
      changes.income - totalOutflow;

    savings += monthlyNetCashFlow;

    const projectedAssets = projectAssets({
      assets,
      monthlyInvestmentContribution:
        changes.investmentContributions,
    });

    const projectedLiabilities = projectLiabilities({
      liabilities,
      debtPayments: changes.debtPayments,
    });

    const netWorth =
      savings + projectedAssets - projectedLiabilities;

    const riskScore = calculateRiskScore({
      monthlyIncome: changes.income,
      monthlyExpenses: totalOutflow,
      savings,
      liabilities,
    });

    monthlyResults.push({
      month,
      date: new Date(currentDate),
      income: roundCurrency(changes.income),
      expenses: roundCurrency(changes.expenses),
      oneTimeExpenses: roundCurrency(changes.oneTimeExpenses),
      investmentContributions: roundCurrency(
        changes.investmentContributions
      ),
      debtPayments: roundCurrency(changes.debtPayments),
      netCashFlow: roundCurrency(monthlyNetCashFlow),
      endingSavings: roundCurrency(savings),
      projectedAssets,
      projectedLiabilities,
      netWorth: roundCurrency(netWorth),
      riskScore,
      riskLevel: getRiskLevel(riskScore),
    });

    currentDate.setMonth(currentDate.getMonth() + 1);
  }

  const finalMonth =
    monthlyResults[monthlyResults.length - 1];

  const goalImpact = goals.map((goal) => {
    const requiredMonthlyContribution =
      getGoalMonthlyRequirement(goal, startDate);

    const projectedContribution =
      Math.max(finalMonth.netCashFlow, 0);

    const estimatedMonthsToGoal =
      projectedContribution > 0
        ? Math.ceil(
            Math.max(
              goal.targetAmount - goal.currentAmount,
              0
            ) / projectedContribution
          )
        : null;

    return {
      goalId: goal._id,
      name: goal.name,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      progressPercentage: roundCurrency(
        getGoalProgress(goal)
      ),
      requiredMonthlyContribution: roundCurrency(
        requiredMonthlyContribution
      ),
      estimatedMonthsToGoal,
    };
  });

  return {
    startingState: {
      savings: roundCurrency(profile.currentSavings || 0),
      monthlyIncome: roundCurrency(effectiveIncome),
      monthlyExpenses: roundCurrency(effectiveExpenses),
      totalAssets: roundCurrency(getTotalAssetValue(assets)),
      totalLiabilities: roundCurrency(
        getTotalLiabilityValue(liabilities)
      ),
    },

    monthlyResults,

    endingState: {
      savings: finalMonth.endingSavings,
      assets: finalMonth.projectedAssets,
      liabilities: finalMonth.projectedLiabilities,
      netWorth: finalMonth.netWorth,
    },

    goalImpact,

    riskAssessment: {
      score: finalMonth.riskScore,
      level: finalMonth.riskLevel,
    },

    summary: {
      simulationMonths,
      totalNetCashFlow: roundCurrency(
        monthlyResults.reduce(
          (total, result) => total + result.netCashFlow,
          0
        )
      ),
      startingSavings: roundCurrency(
        profile.currentSavings || 0
      ),
      endingSavings: finalMonth.endingSavings,
      savingsChange: roundCurrency(
        finalMonth.endingSavings -
          Number(profile.currentSavings || 0)
      ),
    },
  };
};

module.exports = {
  simulateFinancialFuture,
};