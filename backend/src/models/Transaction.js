const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    type: {
      type: String,
      required: true,
      enum: ["income", "expense"],
      index: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: [50, "Category cannot exceed 50 characters"],
    },

    subcategory: {
      type: String,
      trim: true,
      maxlength: [50, "Subcategory cannot exceed 50 characters"],
      default: null,
    },

    amount: {
      type: Number,
      required: true,
      min: [0.01, "Transaction amount must be greater than zero"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [200, "Description cannot exceed 200 characters"],
      default: "",
    },

    date: {
      type: Date,
      required: true,
      index: true,
    },

    isRecurring: {
      type: Boolean,
      default: false,
    },

    recurringFrequency: {
      type: String,
      enum: ["weekly", "monthly", "quarterly", "yearly", null],
      default: null,
    },

    source: {
      type: String,
      enum: ["manual", "imported", "system"],
      default: "manual",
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

/*
 * Compound indexes for common FinTwin queries.
 * These will help when we calculate monthly cash flow
 * and category-based spending.
 */
transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, type: 1, date: -1 });
transactionSchema.index({ userId: 1, category: 1, date: -1 });

/*
 * Validate recurring frequency.
 * A non-recurring transaction should not have a frequency.
 */
transactionSchema.pre("validate", function () {
  if (!this.isRecurring) {
    this.recurringFrequency = null;
  }

  if (this.isRecurring && !this.recurringFrequency) {
    throw new Error(
      "Recurring frequency is required for recurring transactions"
    );
  }
});

module.exports = mongoose.model("Transaction", transactionSchema);