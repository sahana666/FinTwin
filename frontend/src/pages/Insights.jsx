import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CircleDollarSign,
  Lightbulb,
  RefreshCw,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { insightsApi } from "../services/api";

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
};

const severityConfig = {
  critical: {
    label: "Critical",
    icon: ShieldAlert,
    card:
      "border-red-200 bg-red-50",
    iconBox:
      "bg-red-100 text-red-600",
    title:
      "text-red-900",
    message:
      "text-red-700",
  },

  warning: {
    label: "Attention",
    icon: AlertTriangle,
    card:
      "border-amber-200 bg-amber-50",
    iconBox:
      "bg-amber-100 text-amber-600",
    title:
      "text-amber-900",
    message:
      "text-amber-700",
  },

  info: {
    label: "Insight",
    icon: Lightbulb,
    card:
      "border-blue-200 bg-blue-50",
    iconBox:
      "bg-blue-100 text-blue-600",
    title:
      "text-blue-900",
    message:
      "text-blue-700",
  },

  success: {
    label: "Looking good",
    icon: CheckCircle2,
    card:
      "border-emerald-200 bg-emerald-50",
    iconBox:
      "bg-emerald-100 text-emerald-600",
    title:
      "text-emerald-900",
    message:
      "text-emerald-700",
  },
};

const Insights = () => {
  const [data, setData] = useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState("");

  const fetchInsights = useCallback(
    async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await insightsApi.get();

        setData(
          response.data.data
        );
      } catch (err) {
        console.error(
          "Insights error:",
          err
        );

        setError(
          err?.response?.data?.message ||
            "Unable to load financial insights."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  const summary = data?.summary;

  const insights = data?.insights || [];

  const emergencyFundProgress =
    useMemo(() => {
      const emergencyInsight =
        insights.find(
          (insight) =>
            insight.type ===
            "emergency_fund"
        );

      return Number(
        emergencyInsight?.metadata
          ?.progress || 0
      );
    }, [insights]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-4 w-32 rounded bg-slate-200" />
          <div className="mt-3 h-9 w-64 rounded bg-slate-200" />
          <div className="mt-3 h-5 w-96 max-w-full rounded bg-slate-200" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({
            length: 4,
          }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {Array.from({
            length: 4,
          }).map((_, index) => (
            <div
              key={index}
              className="h-40 animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <section>
          <p className="text-sm font-semibold text-blue-600">
            Financial intelligence
          </p>

          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">
            Insights
          </h1>
        </section>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={20}
              className="mt-0.5 text-red-600"
            />

            <div>
              <h2 className="font-semibold text-red-900">
                Unable to load insights
              </h2>

              <p className="mt-1 text-sm text-red-700">
                {error}
              </p>

              <button
                type="button"
                onClick={fetchInsights}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                <RefreshCw size={15} />
                Try again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            Financial intelligence
          </p>

          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">
            Insights
          </h1>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
            Understand what your financial data is
            telling you and where you can improve.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchInsights}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh insights
        </button>
      </section>

      {/* Intelligence banner */}
      <section className="overflow-hidden rounded-2xl bg-slate-950 p-6 text-white shadow-lg">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                <Lightbulb size={18} />
              </div>

              <span className="text-sm font-semibold text-blue-300">
                FinTwin Intelligence
              </span>
            </div>

            <h2 className="mt-4 text-xl font-semibold">
              Your financial picture at a glance
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              These insights are generated from your
              financial profile, transactions, assets,
              liabilities, and active goals.
            </p>
          </div>

          <div className="shrink-0">
            <div className="text-right">
              <p className="text-xs text-slate-500">
                Insights generated
              </p>

              <p className="mt-1 text-3xl font-semibold">
                {summary?.insightCount || 0}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Summary cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={<Wallet size={19} />}
          label="Monthly income"
          value={formatCurrency(
            summary?.monthlyIncome
          )}
        />

        <MetricCard
          icon={<CircleDollarSign size={19} />}
          label="Monthly surplus"
          value={formatCurrency(
            summary?.monthlySurplus
          )}
          positive={
            Number(
              summary?.monthlySurplus || 0
            ) >= 0
          }
        />

        <MetricCard
          icon={<TrendingUp size={19} />}
          label="Net worth"
          value={formatCurrency(
            summary?.netWorth
          )}
          positive={
            Number(
              summary?.netWorth || 0
            ) >= 0
          }
        />

        <MetricCard
          icon={<ShieldAlert size={19} />}
          label="Liabilities"
          value={formatCurrency(
            summary?.totalLiabilities
          )}
        />
      </section>

      {/* Health overview */}
      <section className="grid gap-5 lg:grid-cols-[1fr_0.75fr]">
        {/* Emergency fund */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Emergency fund
              </p>

              <h2 className="mt-2 text-xl font-semibold text-slate-950">
                Financial safety buffer
              </h2>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ShieldAlert size={19} />
            </div>
          </div>

          <div className="mt-7">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-semibold text-slate-950">
                  {emergencyFundProgress.toFixed(
                    0
                  )}
                  %
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  of your target reached
                </p>
              </div>

              <p className="text-sm font-medium text-slate-500">
                {formatCurrency(
                  summary?.monthlySurplus
                )}{" "}
                monthly surplus
              </p>
            </div>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-700"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(
                      0,
                      emergencyFundProgress
                    )
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Insight distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Insight distribution
          </p>

          <h2 className="mt-2 text-xl font-semibold text-slate-950">
            What needs your attention?
          </h2>

          <div className="mt-6 space-y-4">
            <DistributionRow
              label="Critical"
              value={
                summary?.criticalCount ||
                0
              }
              total={
                summary?.insightCount ||
                1
              }
              className="bg-red-500"
            />

            <DistributionRow
              label="Attention"
              value={
                summary?.warningCount ||
                0
              }
              total={
                summary?.insightCount ||
                1
              }
              className="bg-amber-500"
            />

            <DistributionRow
              label="Positive"
              value={
                summary?.successCount ||
                0
              }
              total={
                summary?.insightCount ||
                1
              }
              className="bg-emerald-500"
            />
          </div>
        </div>
      </section>

      {/* Insights */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-950">
            Your financial insights
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Actionable observations based on your current financial state.
          </p>
        </div>

        {insights.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
            <Lightbulb
              size={26}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 font-semibold text-slate-800">
              No insights available
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Add more financial information to generate deeper analysis.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {insights.map(
              (insight, index) => (
                <InsightCard
                  key={`${insight.type}-${index}`}
                  insight={insight}
                />
              )
            )}
          </div>
        )}
      </section>

      {/* Financial numbers */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-950">
            Financial position
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Core numbers used by the FinTwin intelligence engine.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <PositionCard
            label="Income"
            value={formatCurrency(
              summary?.monthlyIncome
            )}
          />

          <PositionCard
            label="Expenses"
            value={formatCurrency(
              summary?.monthlyExpenses
            )}
          />

          <PositionCard
            label="Assets"
            value={formatCurrency(
              summary?.totalAssets
            )}
          />

          <PositionCard
            label="Liabilities"
            value={formatCurrency(
              summary?.totalLiabilities
            )}
          />
        </div>
      </section>
    </div>
  );
};

const MetricCard = ({
  icon,
  label,
  value,
  positive,
}) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
        {icon}
      </div>

      {positive !== undefined && (
        <span
          className={`flex items-center gap-1 text-xs font-semibold ${
            positive
              ? "text-emerald-600"
              : "text-red-600"
          }`}
        >
          {positive ? (
            <TrendingUp size={13} />
          ) : (
            <TrendingDown size={13} />
          )}

          {positive
            ? "Positive"
            : "Needs attention"}
        </span>
      )}
    </div>

    <p className="mt-5 text-xs font-medium text-slate-400">
      {label}
    </p>

    <p className="mt-1 truncate text-xl font-semibold text-slate-950">
      {value}
    </p>
  </div>
);

const DistributionRow = ({
  label,
  value,
  total,
  className,
}) => {
  const percentage =
    total > 0
      ? Math.min(
          100,
          (value / total) * 100
        )
      : 0;

  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600">
          {label}
        </span>

        <span className="font-semibold text-slate-800">
          {value}
        </span>
      </div>

      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${className}`}
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
};

const InsightCard = ({
  insight,
}) => {
  const config =
    severityConfig[
      insight.severity
    ] ||
    severityConfig.info;

  const Icon = config.icon;

  return (
    <article
      className={`rounded-2xl border p-5 ${config.card}`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.iconBox}`}
        >
          <Icon size={19} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className={`font-semibold ${config.title}`}
            >
              {insight.title}
            </h3>

            <span className="rounded-full bg-white/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              {config.label}
            </span>
          </div>

          <p
            className={`mt-2 text-sm leading-6 ${config.message}`}
          >
            {insight.message}
          </p>

          {insight.metadata && (
            <InsightMetadata
              metadata={insight.metadata}
              type={insight.type}
            />
          )}
        </div>
      </div>
    </article>
  );
};

const InsightMetadata = ({
  metadata,
  type,
}) => {
  if (type === "emergency_fund") {
    return (
      <div className="mt-4 grid grid-cols-2 gap-2">
        <MiniStat
          label="Current"
          value={formatCurrency(
            metadata.currentSavings
          )}
        />

        <MiniStat
          label="Target"
          value={formatCurrency(
            metadata.target
          )}
        />
      </div>
    );
  }

  if (type === "cash_flow") {
    return (
      <div className="mt-4 grid grid-cols-3 gap-2">
        <MiniStat
          label="Income"
          value={formatCurrency(
            metadata.income
          )}
        />

        <MiniStat
          label="Expenses"
          value={formatCurrency(
            metadata.expenses
          )}
        />

        <MiniStat
          label="Savings rate"
          value={`${Number(
            metadata.savingsRate || 0
          ).toFixed(0)}%`}
        />
      </div>
    );
  }

  if (type === "debt") {
    return (
      <div className="mt-4 grid grid-cols-2 gap-2">
        <MiniStat
          label="Assets"
          value={formatCurrency(
            metadata.totalAssets
          )}
        />

        <MiniStat
          label="Liabilities"
          value={formatCurrency(
            metadata.totalLiabilities
          )}
        />
      </div>
    );
  }

  if (
    type === "goal" ||
    type === "goal_contribution"
  ) {
    return (
      <div className="mt-4 grid grid-cols-2 gap-2">
        {metadata.progress !==
          undefined && (
          <MiniStat
            label="Progress"
            value={`${Number(
              metadata.progress
            ).toFixed(0)}%`}
          />
        )}

        {metadata.remaining !==
          undefined && (
          <MiniStat
            label="Remaining"
            value={formatCurrency(
              metadata.remaining
            )}
          />
        )}

        {metadata.monthlySurplus !==
          undefined && (
          <MiniStat
            label="Monthly surplus"
            value={formatCurrency(
              metadata.monthlySurplus
            )}
          />
        )}

        {metadata.plannedContributions !==
          undefined && (
          <MiniStat
            label="Planned"
            value={formatCurrency(
              metadata.plannedContributions
            )}
          />
        )}
      </div>
    );
  }

  return null;
};

const MiniStat = ({
  label,
  value,
}) => (
  <div className="rounded-lg bg-white/60 px-3 py-2">
    <p className="text-[10px] font-medium text-slate-400">
      {label}
    </p>

    <p className="mt-0.5 text-xs font-semibold text-slate-700">
      {value}
    </p>
  </div>
);

const PositionCard = ({
  label,
  value,
}) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <p className="text-xs font-medium text-slate-400">
      {label}
    </p>

    <p className="mt-2 text-xl font-semibold text-slate-950">
      {value}
    </p>
  </div>
);

export default Insights;