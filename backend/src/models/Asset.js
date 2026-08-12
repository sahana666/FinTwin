const mongoose = require("mongoose");

const assetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: [true, "Asset name is required"],
      trim: true,
      maxlength: [100, "Asset name cannot exceed 100 characters"],
    },

    type: {
      type: String,
      required: [true, "Asset type is required"],
      enum: [
        "cash",
        "bank_account",
        "fixed_deposit",
        "stocks",
        "mutual_fund",
        "gold",
        "real_estate",
        "vehicle",
        "retirement",
        "other",
      ],
    },

    currentValue: {
      type: Number,
      required: [true, "Current value is required"],
      min: [0, "Asset value cannot be negative"],
    },

    expectedAnnualGrowth: {
      type: Number,
      default: 0,
      min: [-100, "Growth rate cannot be below -100%"],
      max: [100, "Growth rate cannot exceed 100%"],
    },

    isLiquid: {
      type: Boolean,
      default: true,
    },

    purchaseValue: {
      type: Number,
      default: null,
      min: [0, "Purchase value cannot be negative"],
    },

    acquiredDate: {
      type: Date,
      default: null,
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

assetSchema.index({ userId: 1, type: 1 });

module.exports = mongoose.model("Asset", assetSchema);