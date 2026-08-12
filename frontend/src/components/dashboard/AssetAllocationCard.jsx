import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
};

const chartColors = [
  "#0f172a",
  "#2563eb",
  "#14b8a6",
  "#8b5cf6",
  "#f59e0b",
  "#64748b",
];

const AssetAllocationCard = ({
  data = [],
}) => {
  const chartData = data.map((item) => ({
    ...item,
    value: Number(item.value || 0),
  }));

  const total = chartData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-base font-semibold text-slate-950">
          Asset allocation
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Distribution of your current assets.
        </p>
      </div>

      {chartData.length === 0 ? (
        <div className="flex h-64 items-center justify-center">
          <div className="text-center">
            <p className="text-sm font-medium text-slate-700">
              No asset data yet
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Add assets to visualize your portfolio.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-5">
          <div className="h-64">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="type"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={3}
                  stroke="none"
                >
                  {chartData.map(
                    (_, index) => (
                      <Cell
                        key={`asset-${index}`}
                        fill={
                          chartColors[
                            index %
                              chartColors.length
                          ]
                        }
                      />
                    )
                  )}
                </Pie>

                <Tooltip
                  formatter={(value) =>
                    formatCurrency(value)
                  }
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow:
                      "0 10px 30px rgba(15, 23, 42, 0.08)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3">
            {chartData
              .slice(0, 6)
              .map((item, index) => {
                const percentage =
                  total > 0
                    ? (item.value / total) *
                      100
                    : 0;

                return (
                  <div
                    key={item.type}
                    className="flex items-center justify-between gap-4"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            chartColors[
                              index %
                                chartColors.length
                            ],
                        }}
                      />

                      <span className="truncate text-xs capitalize text-slate-500">
                        {String(
                          item.type
                        ).replace(
                          /_/g,
                          " "
                        )}
                      </span>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-xs font-semibold text-slate-800">
                        {formatCurrency(
                          item.value
                        )}
                      </p>

                      <p className="text-[11px] text-slate-400">
                        {percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetAllocationCard;