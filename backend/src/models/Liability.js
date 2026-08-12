const mongoose = require("mongoose");

const liabilitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: [true, "Liability name is required"],
      trim: true,
      maxlength: [100, "Liability name cannot exceed 100 characters"],
    },

    type: {
      type: String,
      required: [true, "Liability type is required"],
      enum: [
        "personal_loan",
        "home_loan",
        "education_loan",
        "vehicle_loan",
        "credit_card",
        "emi",
        "other",
      ],
    },

    originalPrincipal: {
      type: Number,
      required: [true, "Original principal is required"],
      min: [0, "Principal cannot be negative"],
    },

    remainingAmount: {
      type: Number,
      required: [true, "Remaining amount is required"],
      min: [0, "Remaining amount cannot be negative"],
    },

    annualInterestRate: {
      type: Number,
      default: 0,
      min: [0, "Interest rate cannot be negative"],
      max: [100, "Interest rate cannot exceed 100%"],
    },

    monthlyPayment: {
      type: Number,
      required: [true, "Monthly payment is required"],
      min: [0, "Monthly payment cannot be negative"],
    },

    remainingMonths: {
      type: Number,
      required: [true, "Remaining months is required"],
      min: [0, "Remaining months cannot be negative"],
    },

    dueDay: {
      type: Number,
      default: null,
      min: [1, "Due day must be between 1 and 31"],
      max: [31, "Due day must be between 1 and 31"],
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

liabilitySchema.index({ userId: 1, type: 1 });

module.exports = mongoose.model("Liability", liabilitySchema);