const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: [true, "Goal name is required"],
      trim: true,
      maxlength: [100, "Goal name cannot exceed 100 characters"],
    },

    category: {
      type: String,
      required: [true, "Goal category is required"],
      enum: [
        "emergency_fund",
        "education",
        "travel",
        "vehicle",
        "home",
        "investment",
        "retirement",
        "purchase",
        "other",
      ],
    },

    targetAmount: {
      type: Number,
      required: [true, "Target amount is required"],
      min: [1, "Target amount must be greater than zero"],
    },

    currentAmount: {
      type: Number,
      default: 0,
      min: [0, "Current amount cannot be negative"],
    },

    targetDate: {
      type: Date,
      required: [true, "Target date is required"],
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },

    monthlyContribution: {
      type: Number,
      default: 0,
      min: [0, "Monthly contribution cannot be negative"],
    },

    status: {
      type: String,
      enum: ["active", "completed", "paused", "cancelled"],
      default: "active",
    },

    notes: {
      type: String,
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

goalSchema.index({ userId: 1, status: 1 });
goalSchema.index({ userId: 1, targetDate: 1 });

/*
 * Prevent the current amount from exceeding the target amount.
 */
goalSchema.pre("validate", function () {
  if (this.currentAmount > this.targetAmount) {
    throw new Error(
      "Current amount cannot exceed the target amount"
    );
  }

  if (
    this.targetDate &&
    this.targetDate <= new Date()
  ) {
    throw new Error(
      "Target date must be in the future"
    );
  }
});

module.exports = mongoose.model("Goal", goalSchema);