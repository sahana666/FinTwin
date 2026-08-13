import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AlertCircle,
  CheckCircle2,
  DollarSign,
  Save,
  Shield,
  UserRound,
} from "lucide-react";

import { profileApi } from "../services/api";

const initialForm = {
  monthlyIncome: "",
  otherMonthlyIncome: "",
  monthlyFixedExpenses: "",
  monthlyVariableExpenses: "",
  currentSavings: "",
  emergencyFundTarget: "",
  monthlySavingsTarget: "",
  riskTolerance: "moderate",
  financialSituation: "employed",
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
};

const Settings = () => {
  const [form, setForm] =
    useState(initialForm);

  const [profileExists, setProfileExists] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  /*
   * Load the user's financial profile.
   *
   * 200 = profile exists
   * 404 = new user, profile does not exist yet
   */
  const fetchProfile =
    useCallback(async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await profileApi.get();

        const profile =
          response.data.data;

        setProfileExists(true);

        setForm({
          monthlyIncome:
            profile.monthlyIncome ?? "",

          otherMonthlyIncome:
            profile.otherMonthlyIncome ?? "",

          monthlyFixedExpenses:
            profile.monthlyFixedExpenses ?? "",

          monthlyVariableExpenses:
            profile.monthlyVariableExpenses ??
            "",

          currentSavings:
            profile.currentSavings ?? "",

          emergencyFundTarget:
            profile.emergencyFundTarget ??
            "",

          monthlySavingsTarget:
            profile.monthlySavingsTarget ??
            "",

          riskTolerance:
            profile.riskTolerance ||
            "moderate",

          financialSituation:
            profile.financialSituation ||
            "employed",
        });
      } catch (err) {
        console.error(
          "Profile loading error:",
          err
        );

        /*
         * A 404 is expected for a brand-new user.
         * It means they simply haven't created
         * their financial profile yet.
         */
        if (
          err?.response?.status === 404
        ) {
          setProfileExists(false);
          setForm(initialForm);
          setError("");
          return;
        }

        setError(
          err?.response?.data?.message ||
            "Unable to load your financial profile."
        );
      } finally {
        setLoading(false);
      }
    }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateField = (
    field,
    value
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setSuccess("");
    setError("");
  };

  const monthlyExpenses = useMemo(() => {
    return (
      Number(
        form.monthlyFixedExpenses || 0
      ) +
      Number(
        form.monthlyVariableExpenses || 0
      )
    );
  }, [
    form.monthlyFixedExpenses,
    form.monthlyVariableExpenses,
  ]);

  const monthlySurplus = useMemo(() => {
    return (
      Number(form.monthlyIncome || 0) +
      Number(
        form.otherMonthlyIncome || 0
      ) -
      monthlyExpenses
    );
  }, [
    form.monthlyIncome,
    form.otherMonthlyIncome,
    monthlyExpenses,
  ]);

  const savingsRate = useMemo(() => {
    const income =
      Number(form.monthlyIncome || 0) +
      Number(
        form.otherMonthlyIncome || 0
      );

    if (income <= 0) {
      return 0;
    }

    return (
      (monthlySurplus / income) *
      100
    );
  }, [
    form.monthlyIncome,
    form.otherMonthlyIncome,
    monthlySurplus,
  ]);

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const monthlyIncome = Number(
      form.monthlyIncome
    );

    const otherMonthlyIncome =
      Number(
        form.otherMonthlyIncome || 0
      );

    const fixedExpenses = Number(
      form.monthlyFixedExpenses || 0
    );

    const variableExpenses =
      Number(
        form.monthlyVariableExpenses ||
          0
      );

    const currentSavings = Number(
      form.currentSavings
    );

    const emergencyTarget = Number(
      form.emergencyFundTarget || 0
    );

    const savingsTarget = Number(
      form.monthlySavingsTarget || 0
    );

    if (
      !Number.isFinite(
        monthlyIncome
      ) ||
      monthlyIncome < 0
    ) {
      setError(
        "Please enter a valid monthly income."
      );
      return;
    }

    if (
      !Number.isFinite(
        currentSavings
      ) ||
      currentSavings < 0
    ) {
      setError(
        "Please enter valid current savings."
      );
      return;
    }

    if (
      fixedExpenses < 0 ||
      variableExpenses < 0
    ) {
      setError(
        "Expenses cannot be negative."
      );
      return;
    }

    if (
      emergencyTarget < 0 ||
      savingsTarget < 0
    ) {
      setError(
        "Financial targets cannot be negative."
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        monthlyIncome,
        otherMonthlyIncome,
        monthlyFixedExpenses:
          fixedExpenses,
        monthlyVariableExpenses:
          variableExpenses,
        currentSavings,
        emergencyFundTarget:
          emergencyTarget,
        monthlySavingsTarget:
          savingsTarget,
        riskTolerance:
          form.riskTolerance,
        financialSituation:
          form.financialSituation,
      };

      /*
       * Existing user:
       * update the profile.
       *
       * New user:
       * create the profile.
       */
      if (profileExists) {
        await profileApi.update(
          payload
        );

        setSuccess(
          "Financial profile updated successfully."
        );
      } else {
        await profileApi.create(
          payload
        );

        setProfileExists(true);

        setSuccess(
          "Financial profile created successfully."
        );
      }

      // Reload saved values
      await fetchProfile();
    } catch (err) {
      console.error(
        "Profile save error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to save your financial profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-4 w-24 rounded bg-slate-200" />

          <div className="mt-3 h-9 w-56 rounded bg-slate-200" />

          <div className="mt-3 h-5 w-96 max-w-full rounded bg-slate-200" />
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="h-[650px] animate-pulse rounded-2xl bg-slate-200" />

          <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <section>
        <p className="text-sm font-semibold text-blue-600">
          {profileExists
            ? "Account settings"
            : "Welcome to FinTwin"}
        </p>

        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">
          {profileExists
            ? "Financial profile"
            : "Set up your financial profile"}
        </h1>

        <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
          {profileExists
            ? "Keep your financial information up to date so FinTwin can produce more accurate analysis and projections."
            : "Tell FinTwin about your finances so we can build your personalized financial dashboard."}
        </p>
      </section>

      {/* Alerts */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
          />

          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          <CheckCircle2
            size={18}
            className="mt-0.5 shrink-0"
          />

          <span>{success}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">

        {/* Main form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >

          {/* Income */}
          <section>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <DollarSign size={18} />
              </div>

              <div>
                <h2 className="text-base font-semibold text-slate-950">
                  Income
                </h2>

                <p className="text-xs text-slate-400">
                  Your monthly sources of income
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field
                label="Monthly income"
                value={form.monthlyIncome}
                onChange={(value) =>
                  updateField(
                    "monthlyIncome",
                    value
                  )
                }
                placeholder="50000"
                required
              />

              <Field
                label="Other monthly income"
                value={
                  form.otherMonthlyIncome
                }
                onChange={(value) =>
                  updateField(
                    "otherMonthlyIncome",
                    value
                  )
                }
                placeholder="0"
              />
            </div>
          </section>

          <div className="my-7 border-t border-slate-100" />

          {/* Expenses */}
          <section>
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Monthly expenses
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Separate your predictable and variable spending.
              </p>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field
                label="Fixed expenses"
                value={
                  form.monthlyFixedExpenses
                }
                onChange={(value) =>
                  updateField(
                    "monthlyFixedExpenses",
                    value
                  )
                }
                placeholder="20000"
              />

              <Field
                label="Variable expenses"
                value={
                  form.monthlyVariableExpenses
                }
                onChange={(value) =>
                  updateField(
                    "monthlyVariableExpenses",
                    value
                  )
                }
                placeholder="10000"
              />
            </div>
          </section>

          <div className="my-7 border-t border-slate-100" />

          {/* Savings */}
          <section>
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Savings & targets
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Tell FinTwin what you're working toward.
              </p>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field
                label="Current savings"
                value={
                  form.currentSavings
                }
                onChange={(value) =>
                  updateField(
                    "currentSavings",
                    value
                  )
                }
                placeholder="100000"
                required
              />

              <Field
                label="Emergency fund target"
                value={
                  form.emergencyFundTarget
                }
                onChange={(value) =>
                  updateField(
                    "emergencyFundTarget",
                    value
                  )
                }
                placeholder="150000"
              />

              <Field
                label="Monthly savings target"
                value={
                  form.monthlySavingsTarget
                }
                onChange={(value) =>
                  updateField(
                    "monthlySavingsTarget",
                    value
                  )
                }
                placeholder="15000"
              />
            </div>
          </section>

          <div className="my-7 border-t border-slate-100" />

          {/* Situation */}
          <section>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <UserRound size={18} />
              </div>

              <div>
                <h2 className="text-base font-semibold text-slate-950">
                  Financial situation
                </h2>

                <p className="text-xs text-slate-400">
                  This helps FinTwin contextualize your financial state.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <SelectField
                label="Current situation"
                value={
                  form.financialSituation
                }
                onChange={(value) =>
                  updateField(
                    "financialSituation",
                    value
                  )
                }
                options={[
                  {
                    value: "student",
                    label: "Student",
                  },
                  {
                    value: "employed",
                    label: "Employed",
                  },
                  {
                    value: "self-employed",
                    label:
                      "Self-employed",
                  },
                  {
                    value:
                      "business-owner",
                    label:
                      "Business owner",
                  },
                  {
                    value: "other",
                    label: "Other",
                  },
                ]}
              />

              <SelectField
                label="Risk tolerance"
                value={
                  form.riskTolerance
                }
                onChange={(value) =>
                  updateField(
                    "riskTolerance",
                    value
                  )
                }
                options={[
                  {
                    value: "low",
                    label: "Low",
                  },
                  {
                    value: "moderate",
                    label: "Moderate",
                  },
                  {
                    value: "high",
                    label: "High",
                  },
                ]}
              />
            </div>
          </section>

          {/* Save */}
          <div className="mt-8 flex justify-end border-t border-slate-100 pt-6">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-950/10 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={16} />

              {saving
                ? "Saving..."
                : profileExists
                ? "Save changes"
                : "Create financial profile"}
            </button>
          </div>
        </form>

        {/* Live summary */}
        <aside className="space-y-5">
          <div className="rounded-2xl bg-slate-950 p-6 text-white shadow-lg">
            <div className="flex items-center gap-2">
              <Shield
                size={18}
                className="text-blue-400"
              />

              <span className="text-sm font-semibold">
                Financial snapshot
              </span>
            </div>

            <div className="mt-6 space-y-5">
              <Snapshot
                label="Monthly expenses"
                value={formatCurrency(
                  monthlyExpenses
                )}
              />

              <Snapshot
                label="Monthly surplus"
                value={formatCurrency(
                  monthlySurplus
                )}
                valueClass={
                  monthlySurplus >= 0
                    ? "text-emerald-400"
                    : "text-red-400"
                }
              />

              <Snapshot
                label="Savings rate"
                value={`${Math.max(
                  0,
                  savingsRate
                ).toFixed(0)}%`}
              />

              <Snapshot
                label="Current savings"
                value={formatCurrency(
                  form.currentSavings
                )}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
            <div className="flex gap-3">
              <CheckCircle2
                size={18}
                className="mt-0.5 shrink-0 text-blue-600"
              />

              <div>
                <h3 className="text-sm font-semibold text-blue-900">
                  Why this matters
                </h3>

                <p className="mt-1 text-xs leading-5 text-blue-700">
                  FinTwin uses this profile when generating
                  financial insights and running future scenarios.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

const Field = ({
  label,
  value,
  onChange,
  placeholder,
  required = false,
}) => (
  <div>
    <label className="mb-2 block text-sm font-medium text-slate-700">
      {label}

      {required && (
        <span className="ml-1 text-red-500">
          *
        </span>
      )}
    </label>

    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
        ₹
      </span>

      <input
        type="number"
        min="0"
        step="0.01"
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value
          )
        }
        placeholder={placeholder}
        required={required}
        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-8 pr-4 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
      />
    </div>
  </div>
);

const SelectField = ({
  label,
  value,
  onChange,
  options,
}) => (
  <div>
    <label className="mb-2 block text-sm font-medium text-slate-700">
      {label}
    </label>

    <select
      value={value}
      onChange={(event) =>
        onChange(
          event.target.value
        )
      }
      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
    >
      {options.map((option) => (
        <option
          key={option.value}
          value={option.value}
        >
          {option.label}
        </option>
      ))}
    </select>
  </div>
);

const Snapshot = ({
  label,
  value,
  valueClass = "text-white",
}) => (
  <div>
    <p className="text-xs text-slate-500">
      {label}
    </p>

    <p
      className={`mt-1 text-xl font-semibold ${valueClass}`}
    >
      {value}
    </p>
  </div>
);

export default Settings;