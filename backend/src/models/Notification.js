const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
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
      enum: [
        "financial_health",
        "cash_flow",
        "emergency_fund",
        "debt",
        "goal",
        "asset",
        "liability",
        "scenario",
        "system",
      ],
    },

    severity: {
      type: String,
      required: true,
      enum: [
        "critical",
        "attention",
        "positive",
        "info",
      ],
      default: "info",
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    /*
     * Identifies the financial state that
     * produced this notification.
     *
     * Example:
     * emergency_fund:67
     * cash_flow:22000
     * health:needs_attention
     */
    fingerprint: {
      type: String,
      required: true,
      index: true,
    },

    read: {
      type: Boolean,
      default: false,
      index: true,
    },

    dismissed: {
  type: Boolean,
  default: false,
  index: true,
},

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({
  userId: 1,
  createdAt: -1,
});

notificationSchema.index(
  {
    userId: 1,
    fingerprint: 1,
  },
  {
    unique: true,
  }
);

module.exports =
  mongoose.model(
    "Notification",
    notificationSchema
  );