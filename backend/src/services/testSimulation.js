const {
  simulateFinancialFuture,
} = require("./simulationEngine");

const result = simulateFinancialFuture({
  profile: {
    monthlyIncome: 50000,
    otherMonthlyIncome: 0,
    monthlyFixedExpenses: 20000,
    monthlyVariableExpenses: 10000,
    currentSavings: 100000,
  },

  transactions: [],

  assets: [
    {
      currentValue: 50000,
      expectedAnnualGrowth: 8,
    },
  ],

  liabilities: [],

  goals: [],

  scenarioChanges: [
    {
      type: "one_time_expense",
      name: "Laptop",
      amount: 60000,
      startMonth: 1,
      durationMonths: 1,
    },
  ],

  simulationMonths: 12,

  startDate: new Date("2026-08-01"),
});

console.log(JSON.stringify(result, null, 2));