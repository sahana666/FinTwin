const mongoose = require("mongoose");

const financialProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    monthlyIncome: {
      type: Number,
      required: [true, "Monthly income is required"],
      min: [0, "Monthly income cannot be negative"],
    },

    otherMonthlyIncome: {
      type: Number,
      default: 0,
      min: [0, "Other income cannot be negative"],
    },

    monthlyFixedExpenses: {
      type: Number,
      default: 0,
      min: [0, "Fixed expenses cannot be negative"],
    },

    monthlyVariableExpenses: {
      type: Number,
      default: 0,
      min: [0, "Variable expenses cannot be negative"],
    },

    currentSavings: {
      type: Number,
      required: [true, "Current savings is required"],
      min: [0, "Savings cannot be negative"],
    },

    emergencyFundTarget: {
      type: Number,
      default: 0,
      min: [0, "Emergency fund target cannot be negative"],
    },

    monthlySavingsTarget: {
      type: Number,
      default: 0,
      min: [0, "Monthly savings target cannot be negative"],
    },

    riskTolerance: {
      type: String,
      enum: ["low", "moderate", "high"],
      default: "moderate",
    },

    financialSituation: {
      type: String,
      enum: ["student", "employed", "self-employed", "business-owner", "other"],
      default: "employed",
    },

    lastCalculatedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "FinancialProfile",
  financialProfileSchema
);