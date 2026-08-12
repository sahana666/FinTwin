import {
  ArrowDownRight,
  ArrowUpRight,
  Landmark,
  PiggyBank,
  ShieldCheck,
  Wallet,
} from "lucide-react";

import MetricCard from "../components/dashboard/MetricCard";
import useDashboard from "../hooks/useDashboard";
import ExpenseBreakdownCard from "../components/dashboard/ExpenseBreakdownCard";
import AssetAllocationCard from "../components/dashboard/AssetAllocationCard";

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
};

const formatPercent = (value) => {
  return `${Number(value || 0).toFixed(1)}%`;
};

const Dashboard = () => {
  const {
    dashboard,
    loading,
    error,
  } = useDashboard();

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
          <div className="mt-3 h-9 w-64 animate-pulse rounded bg-slate-200" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map(
            (_, index) => (
              <div
                key={index}
                className="h-36 animate-pulse rounded-2xl bg-slate-200"
              />
            )
          )}
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="h-80 animate-pulse rounded-2xl bg-slate-200 xl:col-span-2" />
          <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <h2 className="text-lg font-semibold text-red-900">
            Unable to load dashboard
          </h2>

          <p className="mt-2 text-sm text-red-700">
            {error}
          </p>
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return null;
  }

  const {
    overview,
    cashFlow,
    debt,
    emergencyFund,
    financialHealth,
    expenseBreakdown,
    assetBreakdown,
    goals,
    recentTransactions,
  } = dashboard;

  const healthLabel = {
    healthy: "Healthy",
    needs_attention: "Needs attention",
    at_risk: "At risk",
  };

  const healthColor = {
    healthy:
      "bg-emerald-50 text-emerald-700",
    needs_attention:
      "bg-amber-50 text-amber-700",
    at_risk:
      "bg-red-50 text-red-700",
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <section>
        <p className="text-sm font-semibold text-blue-600">
          Financial overview
        </p>

        <div className="mt-1 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
              Your financial picture
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              A real-time view of your current financial position.
            </p>
          </div>

          <div
            className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
              healthColor[
                financialHealth.status
              ] ||
              "bg-slate-100 text-slate-600"
            }`}
          >
            Financial health:{" "}
            {healthLabel[
              financialHealth.status
            ] ||
              financialHealth.status}
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Net worth"
          value={formatCurrency(
            overview.netWorth
          )}
          description="Assets minus liabilities"
          icon={<Landmark size={19} />}
        />

        <MetricCard
          label="Monthly surplus"
          value={formatCurrency(
            cashFlow.monthlySurplus
          )}
          description="Income minus expenses"
          icon={
            cashFlow.monthlySurplus >= 0 ? (
              <ArrowUpRight size={19} />
            ) : (
              <ArrowDownRight size={19} />
            )
          }
          trend={
            cashFlow.monthlySurplus >= 0
              ? "Positive cash flow"
              : "Negative cash flow"
          }
          trendPositive={
            cashFlow.monthlySurplus >= 0
          }
        />

        <MetricCard
          label="Savings rate"
          value={formatPercent(
            cashFlow.savingsRate
          )}
          description="Monthly income saved"
          icon={<PiggyBank size={19} />}
          trend={
            cashFlow.savingsRate >= 20
              ? "Strong"
              : "Needs attention"
          }
          trendPositive={
            cashFlow.savingsRate >= 20
          }
        />

        <MetricCard
          label="Available savings"
          value={formatCurrency(
            overview.currentSavings
          )}
          description="Current liquid savings"
          icon={<Wallet size={19} />}
        />
      </section>

      {/* Main insights */}
      <section className="grid gap-6 xl:grid-cols-3">

        {/* Cash flow */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Monthly cash flow
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your current income and expense baseline.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-xs font-medium text-emerald-700">
                Income
              </p>

              <p className="mt-2 text-xl font-semibold text-emerald-900">
                {formatCurrency(
                  cashFlow.monthlyIncome
                )}
              </p>
            </div>

            <div className="rounded-xl bg-red-50 p-4">
              <p className="text-xs font-medium text-red-700">
                Expenses
              </p>

              <p className="mt-2 text-xl font-semibold text-red-900">
                {formatCurrency(
                  cashFlow.monthlyExpenses
                )}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-xs font-medium text-blue-700">
                Surplus
              </p>

              <p className="mt-2 text-xl font-semibold text-blue-900">
                {formatCurrency(
                  cashFlow.monthlySurplus
                )}
              </p>
            </div>
          </div>

          <div className="mt-8">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
              <span>Income utilization</span>
              <span>
                {cashFlow.monthlyIncome > 0
                  ? formatPercent(
                      (cashFlow.monthlyExpenses /
                        cashFlow.monthlyIncome) *
                        100
                    )
                  : "0%"}
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-slate-950 transition-all"
                style={{
                  width: `${Math.min(
                    cashFlow.monthlyIncome > 0
                      ? (cashFlow.monthlyExpenses /
                          cashFlow.monthlyIncome) *
                          100
                      : 0,
                    100
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Financial health */}
        <div className="rounded-2xl border border-slate-200 bg-slate-950 p-6 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-400">
                Financial health
              </p>

              <h2 className="mt-1 text-xl font-semibold">
                {healthLabel[
                  financialHealth.status
                ] ||
                  financialHealth.status}
              </h2>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
              <ShieldCheck size={21} />
            </div>
          </div>

          <div className="mt-8">
            <p className="text-4xl font-semibold">
              {Math.max(
                0,
                Math.min(
                  100,
                  Math.round(
                    financialHealth.emergencyMonths *
                      15 +
                      Math.max(
                        0,
                        Math.min(
                          25,
                          cashFlow.savingsRate / 2
                        )
                      ) -
                      Math.max(
                        0,
                        debt.debtToIncome / 3
                      )
                  )
                )
              )}
              <span className="ml-1 text-lg text-slate-500">
                /100
              </span>
            </p>

            <p className="mt-2 text-sm text-slate-400">
              Based on savings resilience,
              cash flow, and debt burden.
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">
                  Emergency coverage
                </span>

                <span className="text-white">
                  {financialHealth.emergencyMonths.toFixed(
                    1
                  )} months
                </span>
              </div>

              <div className="mt-2 h-2 rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-emerald-400"
                  style={{
                    width: `${Math.min(
                      financialHealth.emergencyMonths *
                        16.67,
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">
                  Debt-to-income
                </span>

                <span className="text-white">
                  {formatPercent(
                    debt.debtToIncome
                  )}
                </span>
              </div>

              <div className="mt-2 h-2 rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-blue-400"
                  style={{
                    width: `${Math.min(
                      debt.debtToIncome,
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Analytics */}
<section className="grid gap-6 xl:grid-cols-2">
  <ExpenseBreakdownCard
    data={expenseBreakdown}
  />

  <AssetAllocationCard
    data={assetBreakdown}
  />
</section>

      {/* Goals + Assets */}
      <section className="grid gap-6 xl:grid-cols-2">

        {/* Goals */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Financial goals
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Track progress toward what matters.
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              {goals.length} goals
            </span>
          </div>

          <div className="mt-6 space-y-5">
            {goals.length === 0 ? (
              <div className="rounded-xl bg-slate-50 p-5 text-center">
                <p className="text-sm font-medium text-slate-700">
                  No goals yet
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Create a financial goal to
                  start tracking progress.
                </p>
              </div>
            ) : (
              goals
                .slice(0, 4)
                .map((goal) => (
                  <div key={goal.id}>
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {goal.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {formatCurrency(
                            goal.currentAmount
                          )}{" "}
                          of{" "}
                          {formatCurrency(
                            goal.targetAmount
                          )}
                        </p>
                      </div>

                      <span className="shrink-0 text-sm font-semibold text-slate-700">
                        {formatPercent(
                          goal.progress
                        )}
                      </span>
                    </div>

                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-500 transition-all"
                        style={{
                          width: `${Math.min(
                            goal.progress,
                            100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>

        {/* Assets */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-base font-semibold text-slate-950">
              Asset allocation
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Where your assets are currently positioned.
            </p>
          </div>

          <div className="mt-6 space-y-4">
            {assetBreakdown.length === 0 ? (
              <div className="rounded-xl bg-slate-50 p-5 text-center">
                <p className="text-sm font-medium text-slate-700">
                  No assets recorded
                </p>
              </div>
            ) : (
              assetBreakdown
                .slice(0, 5)
                .map((asset) => {
                  const total =
                    assetBreakdown.reduce(
                      (sum, item) =>
                        sum + item.value,
                      0
                    );

                  const percentage =
                    total > 0
                      ? (asset.value /
                          total) *
                        100
                      : 0;

                  return (
                    <div key={asset.type}>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-sm font-medium capitalize text-slate-700">
                          {asset.type.replace(
                            /_/g,
                            " "
                          )}
                        </span>

                        <div className="text-right">
                          <p className="text-sm font-semibold text-slate-900">
                            {formatCurrency(
                              asset.value
                            )}
                          </p>

                          <p className="text-xs text-slate-400">
                            {formatPercent(
                              percentage
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="mt-2 h-2 rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-slate-900"
                          style={{
                            width: `${percentage}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      </section>

      {/* Recent transactions */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-950">
              Recent activity
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your latest recorded transactions.
            </p>
          </div>

          <span className="text-xs font-medium text-slate-400">
            Latest 10
          </span>
        </div>

        <div className="mt-5 overflow-x-auto">
          {recentTransactions.length ===
          0 ? (
            <div className="rounded-xl bg-slate-50 p-6 text-center">
              <p className="text-sm font-medium text-slate-700">
                No recent transactions
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
                  <th className="pb-3 font-semibold">
                    Description
                  </th>

                  <th className="pb-3 font-semibold">
                    Category
                  </th>

                  <th className="pb-3 font-semibold">
                    Date
                  </th>

                  <th className="pb-3 text-right font-semibold">
                    Amount
                  </th>
                </tr>
              </thead>

              <tbody>
                {recentTransactions.map(
                  (transaction) => {
                    const isIncome =
                      transaction.type ===
                      "income";

                    return (
                      <tr
                        key={
                          transaction._id
                        }
                        className="border-b border-slate-50 last:border-0"
                      >
                        <td className="py-4">
                          <p className="text-sm font-medium text-slate-800">
                            {transaction.description ||
                              "Transaction"}
                          </p>
                        </td>

                        <td className="py-4">
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-600">
                            {transaction.category ||
                              "Other"}
                          </span>
                        </td>

                        <td className="py-4 text-sm text-slate-500">
                          {new Date(
                            transaction.date
                          ).toLocaleDateString(
                            "en-IN"
                          )}
                        </td>

                        <td
                          className={`py-4 text-right text-sm font-semibold ${
                            isIncome
                              ? "text-emerald-600"
                              : "text-slate-800"
                          }`}
                        >
                          {isIncome
                            ? "+"
                            : "-"}
                          {formatCurrency(
                            transaction.amount
                          )}
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Emergency fund */}
      {emergencyFund && (
        <section className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-blue-700">
                Emergency fund
              </p>

              <h2 className="mt-1 text-xl font-semibold text-blue-950">
                {formatCurrency(
                  emergencyFund.current
                )}{" "}
                <span className="text-sm font-normal text-blue-600">
                  of{" "}
                  {formatCurrency(
                    emergencyFund.target
                  )}
                </span>
              </h2>

              <p className="mt-1 text-sm text-blue-700/70">
                {formatCurrency(
                  emergencyFund.remaining
                )}{" "}
                remaining to reach your target.
              </p>
            </div>

            <div className="w-full sm:w-56">
              <div className="mb-2 flex justify-between text-xs font-medium text-blue-700">
                <span>Progress</span>
                <span>
                  {formatPercent(
                    emergencyFund.progress
                  )}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-blue-100">
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{
                    width: `${Math.min(
                      emergencyFund.progress,
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Dashboard;