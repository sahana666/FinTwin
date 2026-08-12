const mongoose = require("mongoose");

const scenarioChangeSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: [
        "income_change",
        "expense_change",
        "one_time_expense",
        "recurring_expense",
        "investment_contribution",
        "debt_payment",
      ],
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    frequency: {
      type: String,
      enum: ["one_time", "monthly", "yearly"],
      default: "one_time",
    },

    startMonth: {
      type: Number,
      required: true,
      min: 1,
      max: 120,
    },

    durationMonths: {
      type: Number,
      default: 1,
      min: 1,
      max: 120,
    },

    percentageChange: {
      type: Number,
      default: null,
      min: -100,
      max: 100,
    },

    category: {
      type: String,
      trim: true,
      maxlength: 50,
      default: null,
    },
  },
  { _id: false }
);

const scenarioSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: [true, "Scenario name is required"],
      trim: true,
      maxlength: [100, "Scenario name cannot exceed 100 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
      default: "",
    },

    simulationMonths: {
      type: Number,
      required: true,
      min: 1,
      max: 120,
      default: 12,
    },

    changes: {
      type: [scenarioChangeSchema],
      validate: {
        validator: (changes) => changes.length > 0,
        message: "A scenario must contain at least one financial change",
      },
    },

    status: {
      type: String,
      enum: ["draft", "simulated", "archived"],
      default: "draft",
    },

    lastSimulatedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

scenarioSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("Scenario", scenarioSchema);