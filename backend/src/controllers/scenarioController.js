const Scenario = require("../models/Scenario");
const FinancialProfile = require("../models/FinancialProfile");
const Transaction = require("../models/Transaction");
const Asset = require("../models/Asset");
const Liability = require("../models/Liability");
const Goal = require("../models/Goal");

const {
  simulateFinancialFuture,
} = require("../services/simulationEngine");

/**
 * Create and simulate a scenario.
 */
const simulateScenario = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const {
      name,
      description,
      simulationMonths = 12,
      changes,
    } = req.body;

    // Basic validation
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Scenario name is required",
      });
    }

    if (!Array.isArray(changes) || changes.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one scenario change is required",
      });
    }

    if (
      !Number.isInteger(Number(simulationMonths)) ||
      Number(simulationMonths) < 1 ||
      Number(simulationMonths) > 120
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Simulation period must be between 1 and 120 months",
      });
    }

    // Load user's current financial state
    const [
      profile,
      transactions,
      assets,
      liabilities,
      goals,
    ] = await Promise.all([
      FinancialProfile.findOne({ userId }).lean(),

      Transaction.find({ userId })
        .sort({ date: -1 })
        .lean(),

      Asset.find({ userId }).lean(),

      Liability.find({ userId }).lean(),

      Goal.find({
        userId,
        status: "active",
      }).lean(),
    ]);

    if (!profile) {
      return res.status(400).json({
        success: false,
        message:
          "Please complete your financial profile before running a simulation",
      });
    }

    // Run deterministic financial simulation
    const simulationResult =
      simulateFinancialFuture({
        profile,
        transactions,
        assets,
        liabilities,
        goals,
        scenarioChanges: changes,
        simulationMonths: Number(simulationMonths),
        startDate: new Date(),
      });

    // Save the scenario definition
    const scenario = await Scenario.create({
      userId,
      name: name.trim(),
      description: description?.trim() || "",
      simulationMonths: Number(simulationMonths),
      changes,
      status: "simulated",
      lastSimulatedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Scenario simulated successfully",
      data: {
        scenario,
        simulation: simulationResult,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all scenarios belonging to the authenticated user.
 */
const getScenarios = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const scenarios = await Scenario.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: scenarios.length,
      data: scenarios,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get one scenario belonging to the authenticated user.
 */
const getScenarioById = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const scenario = await Scenario.findOne({
      _id: req.params.id,
      userId,
    }).lean();

    if (!scenario) {
      return res.status(404).json({
        success: false,
        message: "Scenario not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: scenario,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a scenario belonging to the authenticated user.
 */
const deleteScenario = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const scenario = await Scenario.findOneAndDelete({
      _id: req.params.id,
      userId,
    });

    if (!scenario) {
      return res.status(404).json({
        success: false,
        message: "Scenario not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Scenario deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  simulateScenario,
  getScenarios,
  getScenarioById,
  deleteScenario,
};