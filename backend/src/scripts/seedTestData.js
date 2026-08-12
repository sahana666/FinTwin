require("dotenv").config();

const mongoose = require("mongoose");

const User = require("../models/User");
const FinancialProfile = require("../models/FinancialProfile");
const Transaction = require("../models/Transaction");
const Asset = require("../models/Asset");
const Liability = require("../models/Liability");
const Goal = require("../models/Goal");

const connectDatabase = require("../config/database");

const seedTestData = async () => {
  try {
    await connectDatabase();

    const user = await User.findOne({
      email: "test@fintwin.com",
    });

    if (!user) {
      throw new Error(
        "Test user not found. Register the test user first."
      );
    }

    const userId = user._id;

    await Promise.all([
      FinancialProfile.deleteOne({ userId }),
      Transaction.deleteMany({ userId }),
      Asset.deleteMany({ userId }),
      Liability.deleteMany({ userId }),
      Goal.deleteMany({ userId }),
    ]);

    await FinancialProfile.create({
      userId,

      monthlyIncome: 50000,

      otherMonthlyIncome: 0,

      monthlyFixedExpenses: 20000,

      monthlyVariableExpenses: 10000,

      currentSavings: 100000,

      emergencyFundTarget: 150000,

      monthlySavingsTarget: 15000,

      riskTolerance: "moderate",

      financialSituation: "employed",
    });

    await Transaction.insertMany([
      {
        userId,
        type: "income",
        category: "Salary",
        amount: 50000,
        description: "Monthly salary",
        date: new Date(),
        isRecurring: true,
        recurringFrequency: "monthly",
        source: "manual",
      },

      {
        userId,
        type: "expense",
        category: "Housing",
        amount: 15000,
        description: "Monthly rent",
        date: new Date(),
        isRecurring: true,
        recurringFrequency: "monthly",
        source: "manual",
      },

      {
        userId,
        type: "expense",
        category: "Food",
        amount: 8000,
        description: "Food and groceries",
        date: new Date(),
        isRecurring: true,
        recurringFrequency: "monthly",
        source: "manual",
      },

      {
        userId,
        type: "expense",
        category: "Transport",
        amount: 4000,
        description: "Transportation",
        date: new Date(),
        isRecurring: true,
        recurringFrequency: "monthly",
        source: "manual",
      },
    ]);

    await Asset.create({
      userId,
      name: "Savings Account",
      type: "bank_account",
      currentValue: 100000,
      expectedAnnualGrowth: 3,
      isLiquid: true,
    });

    await Asset.create({
      userId,
      name: "Mutual Fund Portfolio",
      type: "mutual_fund",
      currentValue: 150000,
      expectedAnnualGrowth: 10,
      isLiquid: true,
    });

    await Goal.create({
      userId,
      name: "Emergency Fund",
      category: "emergency_fund",
      targetAmount: 150000,
      currentAmount: 100000,
      targetDate: new Date("2027-03-01"),
      priority: "critical",
      monthlyContribution: 10000,
      status: "active",
    });

    console.log("Test financial data created successfully.");
    console.log(`User: ${user.email}`);
  } catch (error) {
    console.error(
      "Failed to seed test data:",
      error.message
    );
  } finally {
    await mongoose.connection.close();
    console.log("Database connection closed.");
  }
};

seedTestData();