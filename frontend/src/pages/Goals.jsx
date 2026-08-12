import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Pencil,
  Plus,
  Target,
  Trash2,
  X,
} from "lucide-react";

import { goalApi } from "../services/api";

const initialForm = {
  name: "",
  category: "emergency_fund",
  targetAmount: "",
  currentAmount: "",
  monthlyContribution: "",
  targetDate: "",
  priority: "medium",
  description: "",
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
};

const formatDate = (value) => {
  if (!value) return "No target date";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getProgress = (currentAmount, targetAmount) => {
  if (Number(targetAmount) <= 0) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(
      0,
      (Number(currentAmount || 0) /
        Number(targetAmount)) *
        100
    )
  );
};

const getGoalStatus = (currentAmount, targetAmount) => {
  const progress = getProgress(currentAmount, targetAmount);

  if (progress >= 100) {
    return {
      label: "Completed",
      className: "bg-emerald-50 text-emerald-700",
    };
  }

  if (progress >= 75) {
    return {
      label: "On track",
      className: "bg-blue-50 text-blue-700",
    };
  }

  if (progress >= 40) {
    return {
      label: "In progress",
      className: "bg-amber-50 text-amber-700",
    };
  }

  return {
    label: "Getting started",
    className: "bg-slate-100 text-slate-600",
  };
};

const categoryLabels = {
  emergency_fund: "Emergency fund",
  education: "Education",
  travel: "Travel",
  vehicle: "Vehicle",
  home: "Home",
  investment: "Investment",
  retirement: "Retirement",
  purchase: "Purchase",
  other: "Other",
};

const Goals = () => {
  const [goals, setGoals] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);

  const [editingGoal, setEditingGoal] = useState(null);

  const [form, setForm] = useState(initialForm);

  const [saving, setSaving] = useState(false);

  const [deletingId, setDeletingId] = useState(null);

  const fetchGoals = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await goalApi.getAll();

      setGoals(response.data.data || []);
    } catch (err) {
      console.error("Goals error:", err);

      setError(
        err?.response?.data?.message ||
          "Unable to load your goals."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const summary = useMemo(() => {
    const totalTarget = goals.reduce(
      (sum, goal) =>
        sum + Number(goal.targetAmount || 0),
      0
    );

    const totalCurrent = goals.reduce(
      (sum, goal) =>
        sum + Number(goal.currentAmount || 0),
      0
    );

    const totalMonthly = goals.reduce(
      (sum, goal) =>
        sum + Number(goal.monthlyContribution || 0),
      0
    );

    const completed = goals.filter(
      (goal) =>
        Number(goal.currentAmount || 0) >=
        Number(goal.targetAmount || 0)
    ).length;

    return {
      totalTarget,
      totalCurrent,
      totalMonthly,
      completed,
    };
  }, [goals]);

  const openAddGoal = () => {
    setEditingGoal(null);
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  const openEditGoal = (goal) => {
    setEditingGoal(goal);

    setForm({
      name: goal.name || "",
      category: goal.category || "other",
      targetAmount: goal.targetAmount ?? "",
      currentAmount: goal.currentAmount ?? "",
      monthlyContribution:
        goal.monthlyContribution ?? "",
      targetDate: goal.targetDate
        ? new Date(goal.targetDate)
            .toISOString()
            .split("T")[0]
        : "",
      priority: goal.priority || "medium",
      description:
        goal.description ||
        goal.notes ||
        "",
    });

    setError("");
    setShowModal(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!form.name.trim()) {
      setError("Goal name is required.");
      return;
    }

    if (
      form.targetAmount === "" ||
      Number(form.targetAmount) <= 0
    ) {
      setError(
        "Target amount must be greater than zero."
      );
      return;
    }

    if (
      form.currentAmount !== "" &&
      Number(form.currentAmount) < 0
    ) {
      setError(
        "Current amount cannot be negative."
      );
      return;
    }

    if (
      Number(form.currentAmount || 0) >
      Number(form.targetAmount)
    ) {
      setError(
        "Current amount cannot exceed the target amount."
      );
      return;
    }

    if (!form.targetDate) {
      setError("Target date is required.");
      return;
    }

    const selectedDate = new Date(
      `${form.targetDate}T00:00:00`
    );

    if (selectedDate <= new Date()) {
      setError(
        "Target date must be in the future."
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),

        category: form.category,

        targetAmount: Number(
          form.targetAmount
        ),

        currentAmount:
          form.currentAmount === ""
            ? 0
            : Number(form.currentAmount),

        monthlyContribution:
          form.monthlyContribution === ""
            ? 0
            : Number(
                form.monthlyContribution
              ),

        targetDate: form.targetDate,

        priority: form.priority,

        description:
          form.description.trim(),
      };

      if (editingGoal) {
        await goalApi.update(
          editingGoal._id,
          payload
        );
      } else {
        await goalApi.create(payload);
      }

      setShowModal(false);
      setEditingGoal(null);
      setForm(initialForm);

      await fetchGoals();
    } catch (err) {
      console.error("Save goal error:", err);

      setError(
        err?.response?.data?.message ||
          "Unable to save goal."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteGoal = async (id) => {
    if (!window.confirm("Delete this goal?")) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      await goalApi.delete(id);

      setGoals((current) =>
        current.filter(
          (goal) => goal._id !== id
        )
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to delete goal."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            Financial planning
          </p>

          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">
            Goals
          </h1>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
            Turn your financial priorities into measurable targets.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddGoal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-950/10 transition hover:bg-slate-800"
        >
          <Plus size={18} />
          Add goal
        </button>
      </section>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={<Target size={19} />}
          label="Active goals"
          value={goals.length}
        />

        <SummaryCard
          icon={<CircleDollarSign size={19} />}
          label="Total target"
          value={formatCurrency(
            summary.totalTarget
          )}
        />

        <SummaryCard
          icon={<CheckCircle2 size={19} />}
          label="Completed"
          value={`${summary.completed} / ${goals.length}`}
        />

        <SummaryCard
          icon={<CalendarDays size={19} />}
          label="Monthly commitment"
          value={formatCurrency(
            summary.totalMonthly
          )}
        />
      </section>

      {/* Overall progress */}
      {!loading && goals.length > 0 && (
        <section className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-blue-700">
                Overall goal progress
              </p>

              <p className="mt-1 text-sm text-blue-700/70">
                {formatCurrency(
                  summary.totalCurrent
                )}{" "}
                saved toward{" "}
                {formatCurrency(
                  summary.totalTarget
                )}
              </p>
            </div>

            <p className="text-2xl font-semibold text-blue-950">
              {getProgress(
                summary.totalCurrent,
                summary.totalTarget
              ).toFixed(0)}
              %
            </p>
          </div>

          <div className="mt-4 h-3 overflow-hidden rounded-full bg-blue-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-500"
              style={{
                width: `${getProgress(
                  summary.totalCurrent,
                  summary.totalTarget
                )}%`,
              }}
            />
          </div>
        </section>
      )}

      {/* Goals */}
      {loading ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {Array.from({ length: 4 }).map(
            (_, index) => (
              <div
                key={index}
                className="h-64 animate-pulse rounded-2xl bg-slate-200"
              />
            )
          )}
        </div>
      ) : goals.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Target size={24} />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-slate-900">
            No financial goals yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Start with something meaningful — an
            emergency fund, education, travel, a home,
            or long-term wealth.
          </p>

          <button
            type="button"
            onClick={openAddGoal}
            className="mt-6 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Create your first goal
          </button>
        </section>
      ) : (
        <section className="grid gap-5 lg:grid-cols-2">
          {goals.map((goal) => {
            const progress = getProgress(
              goal.currentAmount,
              goal.targetAmount
            );

            const status = getGoalStatus(
              goal.currentAmount,
              goal.targetAmount
            );

            const remaining = Math.max(
              0,
              Number(goal.targetAmount || 0) -
                Number(goal.currentAmount || 0)
            );

            return (
              <article
                key={goal._id}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Target size={20} />
                    </div>

                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold text-slate-900">
                        {goal.name}
                      </h2>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-purple-50 px-2.5 py-1 text-[11px] font-semibold text-purple-700">
                          {categoryLabels[
                            goal.category
                          ] || "Other"}
                        </span>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${status.className}`}
                        >
                          {status.label}
                        </span>

                        {goal.priority && (
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium capitalize text-slate-500">
                            {goal.priority} priority
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        openEditGoal(goal)
                      }
                      aria-label="Edit goal"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      disabled={
                        deletingId === goal._id
                      }
                      onClick={() =>
                        deleteGoal(goal._id)
                      }
                      aria-label="Delete goal"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="mt-6 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400">
                      Saved
                    </p>

                    <p className="mt-1 text-xl font-semibold text-slate-950">
                      {formatCurrency(
                        goal.currentAmount
                      )}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-400">
                      Target
                    </p>

                    <p className="mt-1 text-xl font-semibold text-slate-950">
                      {formatCurrency(
                        goal.targetAmount
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-500">
                      Progress
                    </span>

                    <span className="font-semibold text-slate-800">
                      {progress.toFixed(0)}%
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-500"
                      style={{
                        width: `${progress}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] text-slate-400">
                      Monthly contribution
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {formatCurrency(
                        goal.monthlyContribution
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] text-slate-400">
                      Remaining
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {formatCurrency(
                        remaining
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                  <CalendarDays size={14} />

                  Target date:

                  <span className="font-medium text-slate-600">
                    {formatDate(
                      goal.targetDate
                    )}
                  </span>
                </div>

                {goal.description && (
                  <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
                    {goal.description}
                  </p>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              if (!saving) {
                setShowModal(false);
              }
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">
                  {editingGoal
                    ? "Edit goal"
                    : "Create financial goal"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Define a target and let FinTwin track
                  your progress.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!saving) {
                    setShowModal(false);
                  }
                }}
                aria-label="Close"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-6 space-y-4"
            >
              {/* Goal name */}
              <Field
                label="Goal name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Emergency fund"
                required
              />

              {/* Goal category */}
              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Goal category
                </label>

                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                >
                  <option value="emergency_fund">
                    Emergency fund
                  </option>

                  <option value="education">
                    Education
                  </option>

                  <option value="travel">
                    Travel
                  </option>

                  <option value="vehicle">
                    Vehicle
                  </option>

                  <option value="home">
                    Home
                  </option>

                  <option value="investment">
                    Investment
                  </option>

                  <option value="retirement">
                    Retirement
                  </option>

                  <option value="purchase">
                    Purchase
                  </option>

                  <option value="other">
                    Other
                  </option>
                </select>
              </div>

              {/* Amounts */}
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Target amount"
                  name="targetAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={
                    form.targetAmount
                  }
                  onChange={handleChange}
                  placeholder="300000"
                  required
                />

                <Field
                  label="Current amount"
                  name="currentAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={
                    form.currentAmount
                  }
                  onChange={handleChange}
                  placeholder="100000"
                />
              </div>

              {/* Contribution + date */}
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Monthly contribution"
                  name="monthlyContribution"
                  type="number"
                  min="0"
                  step="0.01"
                  value={
                    form.monthlyContribution
                  }
                  onChange={handleChange}
                  placeholder="15000"
                />

                <Field
                  label="Target date"
                  name="targetDate"
                  type="date"
                  value={
                    form.targetDate
                  }
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Priority */}
              <div>
                <label
                  htmlFor="priority"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Priority
                </label>

                <select
                  id="priority"
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                >
                  <option value="high">
                    High
                  </option>

                  <option value="medium">
                    Medium
                  </option>

                  <option value="low">
                    Low
                  </option>

                  <option value="critical">
                    Critical
                  </option>
                </select>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  maxLength={500}
                  placeholder="What are you saving this money for?"
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingGoal
                  ? "Save changes"
                  : "Create goal"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const SummaryCard = ({
  icon,
  label,
  value,
}) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400">
          {label}
        </p>

        <p className="mt-1 truncate text-xl font-semibold text-slate-950">
          {value}
        </p>
      </div>
    </div>
  </div>
);

const Field = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
  min,
  step,
}) => (
  <div>
    <label
      htmlFor={name}
      className="mb-2 block text-sm font-medium text-slate-700"
    >
      {label}
    </label>

    <input
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      min={min}
      step={step}
      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
    />
  </div>
);

export default Goals;