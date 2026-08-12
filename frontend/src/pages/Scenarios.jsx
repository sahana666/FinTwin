import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DollarSign,
  Play,
  Plus,
  ShieldAlert,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { scenarioApi } from "../services/api";

const initialChange = {
  type: "one_time_expense",
  name: "",
  amount: "",
  frequency: "one_time",
  startMonth: 1,
  durationMonths: 1,
  percentageChange: "",
  category: "",
};

const initialForm = {
  name: "",
  description: "",
  simulationMonths: 12,
  changes: [
    {
      ...initialChange,
    },
  ],
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
};

const changeTypeLabels = {
  income_change: "Income change",
  expense_change: "Expense change",
  one_time_expense: "One-time expense",
  recurring_expense: "Recurring expense",
  investment_contribution:
    "Investment contribution",
  debt_payment: "Debt payment",
};

const riskStyles = {
  low: {
    label: "Low risk",
    className:
      "bg-emerald-50 text-emerald-700 border-emerald-100",
    icon: CheckCircle2,
  },

  medium: {
    label: "Moderate risk",
    className:
      "bg-amber-50 text-amber-700 border-amber-100",
    icon: AlertTriangle,
  },

  high: {
    label: "High risk",
    className:
      "bg-red-50 text-red-700 border-red-100",
    icon: ShieldAlert,
  },
};

const Scenarios = () => {
  const [form, setForm] = useState(initialForm);

  const [result, setResult] = useState(null);

  const [savedScenarios, setSavedScenarios] =
    useState([]);

  const [loading, setLoading] = useState(false);

  const [loadingScenarios, setLoadingScenarios] =
    useState(true);

  const [deletingId, setDeletingId] =
    useState(null);

  const [error, setError] = useState("");

  const fetchScenarios = useCallback(
    async () => {
      try {
        setLoadingScenarios(true);

        const response =
          await scenarioApi.getAll();

        setSavedScenarios(
          response.data.data || []
        );
      } catch (err) {
        console.error(
          "Scenario history error:",
          err
        );
      } finally {
        setLoadingScenarios(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchScenarios();
  }, [fetchScenarios]);

  const updateForm = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const updateChange = (
    index,
    field,
    value
  ) => {
    setForm((current) => ({
      ...current,
      changes: current.changes.map(
        (change, changeIndex) =>
          changeIndex === index
            ? {
                ...change,
                [field]: value,
              }
            : change
      ),
    }));
  };

  const addChange = () => {
    setForm((current) => ({
      ...current,
      changes: [
        ...current.changes,
        {
          ...initialChange,
        },
      ],
    }));
  };

  const removeChange = (index) => {
    if (form.changes.length === 1) {
      return;
    }

    setForm((current) => ({
      ...current,
      changes: current.changes.filter(
        (_, changeIndex) =>
          changeIndex !== index
      ),
    }));
  };

  const handleRunSimulation = async (
    event
  ) => {
    event.preventDefault();

    setError("");
    setResult(null);

    if (!form.name.trim()) {
      setError(
        "Please enter a scenario name."
      );
      return;
    }

    if (
      !Number.isInteger(
        Number(form.simulationMonths)
      ) ||
      Number(form.simulationMonths) < 1 ||
      Number(form.simulationMonths) > 120
    ) {
      setError(
        "Simulation period must be between 1 and 120 months."
      );
      return;
    }

    for (
      let index = 0;
      index < form.changes.length;
      index += 1
    ) {
      const change = form.changes[index];

      if (!change.name.trim()) {
        setError(
          `Please enter a name for change ${index + 1}.`
        );
        return;
      }

      if (
        change.amount === "" ||
        Number(change.amount) < 0
      ) {
        setError(
          `Please enter a valid amount for change ${index + 1}.`
        );
        return;
      }

      if (
        !Number.isInteger(
          Number(change.startMonth)
        ) ||
        Number(change.startMonth) < 1 ||
        Number(change.startMonth) >
          Number(form.simulationMonths)
      ) {
        setError(
          `Start month for change ${index + 1} must be between 1 and the simulation period.`
        );
        return;
      }

      if (
        !Number.isInteger(
          Number(change.durationMonths)
        ) ||
        Number(change.durationMonths) < 1 ||
        Number(change.durationMonths) >
          120
      ) {
        setError(
          `Duration for change ${index + 1} must be at least 1 month.`
        );
        return;
      }

      if (
        change.percentageChange !== "" &&
        (Number(change.percentageChange) <
          -100 ||
          Number(change.percentageChange) >
            100)
      ) {
        setError(
          `Percentage change for change ${index + 1} must be between -100% and 100%.`
        );
        return;
      }
    }

    try {
      setLoading(true);

      const payload = {
        name: form.name.trim(),

        description:
          form.description.trim(),

        simulationMonths: Number(
          form.simulationMonths
        ),

        changes: form.changes.map(
          (change) => ({
            type: change.type,

            name: change.name.trim(),

            amount: Number(
              change.amount
            ),

            frequency:
              change.frequency,

            startMonth: Number(
              change.startMonth
            ),

            durationMonths: Number(
              change.durationMonths
            ),

            percentageChange:
              change.percentageChange ===
              ""
                ? null
                : Number(
                    change.percentageChange
                  ),

            category:
              change.category.trim() ||
              null,
          })
        ),
      };

      const response =
        await scenarioApi.simulate(
          payload
        );

      setResult(
        response.data.data
      );

      await fetchScenarios();
    } catch (err) {
      console.error(
        "Simulation error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to run simulation."
      );
    } finally {
      setLoading(false);
    }
  };

  const deleteScenario = async (
    id
  ) => {
    if (
      !window.confirm(
        "Delete this scenario?"
      )
    ) {
      return;
    }

    try {
      setDeletingId(id);

      await scenarioApi.delete(id);

      setSavedScenarios(
        (current) =>
          current.filter(
            (scenario) =>
              scenario._id !== id
          )
      );

      if (
        result?.scenario?._id === id
      ) {
        setResult(null);
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to delete scenario."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const loadScenarioIntoForm = (
    scenario
  ) => {
    setForm({
      name: scenario.name || "",

      description:
        scenario.description || "",

      simulationMonths:
        scenario.simulationMonths ||
        12,

      changes:
        scenario.changes?.length
          ? scenario.changes.map(
              (change) => ({
                type:
                  change.type ||
                  "one_time_expense",

                name:
                  change.name || "",

                amount:
                  change.amount ?? "",

                frequency:
                  change.frequency ||
                  "one_time",

                startMonth:
                  change.startMonth ||
                  1,

                durationMonths:
                  change.durationMonths ||
                  1,

                percentageChange:
                  change.percentageChange ??
                  "",

                category:
                  change.category || "",
              })
            )
          : [
              {
                ...initialChange,
              },
            ],
    });

    setResult(null);
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const simulation =
    result?.simulation;

  const monthlyResults =
    simulation?.monthlyResults || [];

  const chartData = useMemo(() => {
    return monthlyResults.map(
      (month) => ({
        month: `M${month.month}`,
        savings: Number(
          month.endingSavings || 0
        ),
        netWorth: Number(
          month.netWorth || 0
        ),
      })
    );
  }, [monthlyResults]);

  const riskAssessment =
    simulation?.riskAssessment;

  const riskKey =
    riskAssessment?.level
      ?.toLowerCase() || "low";

  const riskConfig =
    riskStyles[riskKey] ||
    riskStyles.low;

  const RiskIcon =
    riskConfig.icon;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section>
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Sparkles size={21} />
          </div>

          <div>
            <p className="text-sm font-semibold text-blue-600">
              Financial digital twin
            </p>

            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">
              Scenario simulator
            </h1>

            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
              Change one part of your financial life
              and see how it could affect your future.
            </p>
          </div>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertTriangle
            size={18}
            className="mt-0.5 shrink-0"
          />

          <span>{error}</span>
        </div>
      )}

      {/* Main simulator */}
      <section className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        {/* Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Build a scenario
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Define the financial changes you want to test.
              </p>
            </div>

            <div className="hidden rounded-xl bg-slate-100 p-2 text-slate-500 sm:block">
              <BarChart3 size={18} />
            </div>
          </div>

          <form
            onSubmit={handleRunSimulation}
            className="mt-6 space-y-5"
          >
            {/* Scenario name */}
            <div>
              <label
                htmlFor="scenario-name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Scenario name
              </label>

              <input
                id="scenario-name"
                value={form.name}
                onChange={(event) =>
                  updateForm(
                    "name",
                    event.target.value
                  )
                }
                placeholder="Buy a car next year"
                maxLength={100}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="scenario-description"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Description
              </label>

              <textarea
                id="scenario-description"
                value={form.description}
                onChange={(event) =>
                  updateForm(
                    "description",
                    event.target.value
                  )
                }
                placeholder="What financial decision are you exploring?"
                maxLength={500}
                rows={3}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            {/* Duration */}
            <div>
              <label
                htmlFor="simulation-months"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Simulation period
              </label>

              <div className="relative">
                <Clock3
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="simulation-months"
                  type="number"
                  min="1"
                  max="120"
                  value={
                    form.simulationMonths
                  }
                  onChange={(event) =>
                    updateForm(
                      "simulationMonths",
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm text-slate-950 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <p className="mt-1 text-xs text-slate-400">
                Choose between 1 and 120 months.
              </p>
            </div>

            {/* Changes */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    Financial changes
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Add one or more changes to simulate.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addChange}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                >
                  <Plus size={14} />
                  Add change
                </button>
              </div>

              <div className="space-y-4">
                {form.changes.map(
                  (change, index) => (
                    <div
                      key={index}
                      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Change {index + 1}
                        </span>

                        {form.changes.length >
                          1 && (
                          <button
                            type="button"
                            onClick={() =>
                              removeChange(
                                index
                              )
                            }
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            aria-label="Remove change"
                          >
                            <X size={16} />
                          </button>
                        )}
                      </div>

                      <div className="space-y-4">
                        {/* Type */}
                        <div>
                          <label className="mb-2 block text-xs font-medium text-slate-600">
                            Change type
                          </label>

                          <select
                            value={change.type}
                            onChange={(
                              event
                            ) =>
                              updateChange(
                                index,
                                "type",
                                event.target
                                  .value
                              )
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                          >
                            <option value="income_change">
                              Income change
                            </option>

                            <option value="expense_change">
                              Expense change
                            </option>

                            <option value="one_time_expense">
                              One-time expense
                            </option>

                            <option value="recurring_expense">
                              Recurring expense
                            </option>

                            <option value="investment_contribution">
                              Investment contribution
                            </option>

                            <option value="debt_payment">
                              Debt payment
                            </option>
                          </select>
                        </div>

                        {/* Name + Amount */}
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-xs font-medium text-slate-600">
                              Change name
                            </label>

                            <input
                              value={
                                change.name
                              }
                              onChange={(
                                event
                              ) =>
                                updateChange(
                                  index,
                                  "name",
                                  event.target
                                    .value
                                )
                              }
                              placeholder="New car"
                              maxLength={100}
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-xs font-medium text-slate-600">
                              Amount
                            </label>

                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                                ₹
                              </span>

                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={
                                  change.amount
                                }
                                onChange={(
                                  event
                                ) =>
                                  updateChange(
                                    index,
                                    "amount",
                                    event
                                      .target
                                      .value
                                  )
                                }
                                placeholder="300000"
                                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-8 pr-3.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Frequency + Category */}
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-xs font-medium text-slate-600">
                              Frequency
                            </label>

                            <select
                              value={
                                change.frequency
                              }
                              onChange={(
                                event
                              ) =>
                                updateChange(
                                  index,
                                  "frequency",
                                  event.target
                                    .value
                                )
                              }
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                            >
                              <option value="one_time">
                                One time
                              </option>

                              <option value="monthly">
                                Monthly
                              </option>

                              <option value="yearly">
                                Yearly
                              </option>
                            </select>
                          </div>

                          <div>
                            <label className="mb-2 block text-xs font-medium text-slate-600">
                              Category
                            </label>

                            <input
                              value={
                                change.category
                              }
                              onChange={(
                                event
                              ) =>
                                updateChange(
                                  index,
                                  "category",
                                  event.target
                                    .value
                                )
                              }
                              placeholder="Transport"
                              maxLength={50}
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                            />
                          </div>
                        </div>

                        {/* Start + Duration */}
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-xs font-medium text-slate-600">
                              Start month
                            </label>

                            <input
                              type="number"
                              min="1"
                              max={
                                form.simulationMonths
                              }
                              value={
                                change.startMonth
                              }
                              onChange={(
                                event
                              ) =>
                                updateChange(
                                  index,
                                  "startMonth",
                                  event.target
                                    .value
                                )
                              }
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-xs font-medium text-slate-600">
                              Duration (months)
                            </label>

                            <input
                              type="number"
                              min="1"
                              max="120"
                              value={
                                change.durationMonths
                              }
                              onChange={(
                                event
                              ) =>
                                updateChange(
                                  index,
                                  "durationMonths",
                                  event.target
                                    .value
                                )
                              }
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                            />
                          </div>
                        </div>

                        {/* Percentage */}
                        <div>
                          <label className="mb-2 block text-xs font-medium text-slate-600">
                            Percentage change{" "}
                            <span className="font-normal text-slate-400">
                              (optional)
                            </span>
                          </label>

                          <div className="relative">
                            <input
                              type="number"
                              min="-100"
                              max="100"
                              step="0.1"
                              value={
                                change.percentageChange
                              }
                              onChange={(
                                event
                              ) =>
                                updateChange(
                                  index,
                                  "percentageChange",
                                  event.target
                                    .value
                                )
                              }
                              placeholder="10"
                              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 pr-10 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                            />

                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                              %
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-950/10 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Play size={17} />

              {loading
                ? "Running simulation..."
                : "Run simulation"}
            </button>
          </form>
        </div>

        {/* Result */}
        <div className="space-y-6">
          {!result ? (
            <EmptySimulationState />
          ) : (
            <>
              {/* Result header */}
              <section className="rounded-2xl border border-slate-200 bg-slate-950 p-6 text-white shadow-lg">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-400">
                      Simulation result
                    </p>

                    <h2 className="mt-1 text-xl font-semibold">
                      {result.scenario.name}
                    </h2>

                    <p className="mt-1 text-sm text-slate-400">
                      {simulation.summary.simulationMonths} month projection
                    </p>
                  </div>

                  <div
                    className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${riskConfig.className}`}
                  >
                    <RiskIcon size={14} />

                    {riskConfig.label}
                  </div>
                </div>

                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  <ResultMetric
                    label="Starting savings"
                    value={formatCurrency(
                      simulation.summary
                        .startingSavings
                    )}
                  />

                  <ResultMetric
                    label="Ending savings"
                    value={formatCurrency(
                      simulation.summary
                        .endingSavings
                    )}
                  />

                  <ResultMetric
                    label="Savings change"
                    value={formatCurrency(
                      simulation.summary
                        .savingsChange
                    )}
                    positive={
                      simulation.summary
                        .savingsChange >=
                      0
                    }
                  />

                  <ResultMetric
                    label="Risk score"
                    value={`${riskAssessment.score}/100`}
                  />
                </div>
              </section>

              {/* Net worth chart */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div>
                  <h2 className="text-base font-semibold text-slate-950">
                    Projected financial trajectory
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    See how savings and net worth could evolve.
                  </p>
                </div>

                <div className="mt-6 h-72">
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >
                    <AreaChart
                      data={chartData}
                      margin={{
                        top: 10,
                        right: 5,
                        left: 0,
                        bottom: 0,
                      }}
                    >
                      <defs>
                        <linearGradient
                          id="netWorthGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#2563eb"
                            stopOpacity={0.22}
                          />

                          <stop
                            offset="95%"
                            stopColor="#2563eb"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#e2e8f0"
                      />

                      <XAxis
                        dataKey="month"
                        tickLine={false}
                        axisLine={false}
                        tick={{
                          fontSize: 11,
                          fill: "#94a3b8",
                        }}
                      />

                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{
                          fontSize: 11,
                          fill: "#94a3b8",
                        }}
                        tickFormatter={(value) =>
                          `₹${Math.round(
                            value / 1000
                          )}k`
                        }
                      />

                      <Tooltip
                        formatter={(value) =>
                          formatCurrency(value)
                        }
                        contentStyle={{
                          borderRadius:
                            "12px",
                          border:
                            "1px solid #e2e8f0",
                          boxShadow:
                            "0 10px 30px rgba(15, 23, 42, 0.08)",
                        }}
                      />

                      <Area
                        type="monotone"
                        dataKey="netWorth"
                        name="Net worth"
                        stroke="#2563eb"
                        strokeWidth={2.5}
                        fill="url(#netWorthGradient)"
                      />

                      <Area
                        type="monotone"
                        dataKey="savings"
                        name="Savings"
                        stroke="#14b8a6"
                        strokeWidth={2}
                        fill="none"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>

              {/* Ending state */}
              <section className="grid gap-4 sm:grid-cols-3">
                <ResultBox
                  label="Ending savings"
                  value={formatCurrency(
                    simulation.endingState
                      .savings
                  )}
                  icon={<DollarSign size={17} />}
                />

                <ResultBox
                  label="Ending assets"
                  value={formatCurrency(
                    simulation.endingState
                      .assets
                  )}
                  icon={<TrendingUp size={17} />}
                />

                <ResultBox
                  label="Ending net worth"
                  value={formatCurrency(
                    simulation.endingState
                      .netWorth
                  )}
                  icon={<Target size={17} />}
                />
              </section>

              {/* Summary */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-semibold text-slate-950">
                  Scenario summary
                </h2>

                <div className="mt-5 space-y-3">
                  <SummaryRow
                    label="Simulation period"
                    value={`${simulation.summary.simulationMonths} months`}
                  />

                  <SummaryRow
                    label="Total net cash flow"
                    value={formatCurrency(
                      simulation.summary
                        .totalNetCashFlow
                    )}
                    positive={
                      simulation.summary
                        .totalNetCashFlow >=
                      0
                    }
                  />

                  <SummaryRow
                    label="Projected savings change"
                    value={formatCurrency(
                      simulation.summary
                        .savingsChange
                    )}
                    positive={
                      simulation.summary
                        .savingsChange >=
                      0
                    }
                  />

                  <SummaryRow
                    label="Final risk level"
                    value={
                      riskAssessment.level
                    }
                  />
                </div>
              </section>
            </>
          )}
        </div>
      </section>

      {/* Saved scenarios */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-6">
          <h2 className="text-base font-semibold text-slate-950">
            Saved scenarios
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Revisit financial decisions you've already simulated.
          </p>
        </div>

        <div className="p-4 sm:p-6">
          {loadingScenarios ? (
            <div className="space-y-3">
              {Array.from({
                length: 3,
              }).map((_, index) => (
                <div
                  key={index}
                  className="h-16 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : savedScenarios.length ===
            0 ? (
            <div className="rounded-xl bg-slate-50 px-5 py-10 text-center">
              <BarChart3
                size={24}
                className="mx-auto text-slate-300"
              />

              <p className="mt-3 text-sm font-medium text-slate-700">
                No saved scenarios yet
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Run your first simulation to create one.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {savedScenarios.map(
                (scenario) => (
                  <div
                    key={scenario._id}
                    className="flex flex-col gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-slate-200 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm font-semibold text-slate-800">
                          {scenario.name}
                        </h3>

                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold capitalize text-emerald-700">
                          {scenario.status}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <CalendarDays
                            size={13}
                          />
                          {scenario.simulationMonths} months
                        </span>

                        <span>
                          {scenario.changes?.length ||
                            0}{" "}
                          changes
                        </span>

                        {scenario.createdAt && (
                          <span>
                            {new Date(
                              scenario.createdAt
                            ).toLocaleDateString(
                              "en-IN"
                            )}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          loadScenarioIntoForm(
                            scenario
                          )
                        }
                        className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                      >
                        Load
                      </button>

                      <button
                        type="button"
                        disabled={
                          deletingId ===
                          scenario._id
                        }
                        onClick={() =>
                          deleteScenario(
                            scenario._id
                          )
                        }
                        aria-label="Delete scenario"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const EmptySimulationState = () => (
  <div className="flex min-h-[620px] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
    <div className="max-w-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm">
        <BarChart3 size={25} />
      </div>

      <h2 className="mt-5 text-lg font-semibold text-slate-900">
        Your projection will appear here
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Define a financial scenario on the left and
        run the simulation to see projected savings,
        net worth, cash flow, and risk.
      </p>
    </div>
  </div>
);

const ResultMetric = ({
  label,
  value,
  positive,
}) => (
  <div className="rounded-xl border border-white/10 bg-white/[0.05] p-4">
    <p className="text-xs text-slate-400">
      {label}
    </p>

    <p
      className={`mt-2 text-lg font-semibold ${
        positive === true
          ? "text-emerald-400"
          : positive === false
          ? "text-red-400"
          : "text-white"
      }`}
    >
      {value}
    </p>
  </div>
);

const ResultBox = ({
  label,
  value,
  icon,
}) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
      {icon}
    </div>

    <p className="mt-4 text-xs font-medium text-slate-400">
      {label}
    </p>

    <p className="mt-1 text-xl font-semibold text-slate-950">
      {value}
    </p>
  </div>
);

const SummaryRow = ({
  label,
  value,
  positive,
}) => (
  <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
    <span className="text-sm text-slate-500">
      {label}
    </span>

    <span
      className={`text-sm font-semibold capitalize ${
        positive === true
          ? "text-emerald-600"
          : positive === false
          ? "text-red-600"
          : "text-slate-800"
      }`}
    >
      {value}
    </span>
  </div>
);

export default Scenarios;