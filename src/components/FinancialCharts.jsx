import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";

import { formatCurrency } from "../utils/formatters.js";

function FinancialTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const record = payload[0].payload;

  return (
    <div className="chart-tooltip">
      <strong>FY {record.year}</strong>

      <p>Revenue: {formatCurrency(record.revenue)}</p>
      <p>Profit: {formatCurrency(record.profit)}</p>

      {record.suspicious && (
        <small>Warning: Reported figures require verification.</small>
      )}
    </div>
  );
}

export default function FinancialCharts({ financials }) {
  const chartData = financials.map((record) => ({
    ...record,
    revenueLakhs:
      record.revenue === null ? null : record.revenue / 100000,
    profitLakhs:
      record.profit === null ? null : record.profit / 100000,
  }));

  if (!chartData.some((item) => item.status === "available")) {
    return (
      <section className="panel">
        <h2>Financial Performance</h2>
        <p>No usable financial accounts are available.</p>
      </section>
    );
  }

  return (
    <section className="financial-section" id="financials">
      <div className="section-heading">
        <h2>Financial Performance</h2>
        <p>Track revenue and profitability across financial years.</p>
      </div>

      <div className="charts-grid">
        <article className="panel">
          <h3>Revenue Trend</h3>
          <p className="muted">Amounts in ₹ lakhs</p>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />

              <XAxis
                dataKey="year"
                tick={{ fontSize: 10 }}
                interval="preserveStartEnd"
              />

              <YAxis tick={{ fontSize: 11 }} width={50} />

              <Tooltip content={<FinancialTooltip />} />

              <Bar dataKey="revenueLakhs" radius={[5, 5, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell
                    key={entry.year}
                    fill={entry.suspicious ? "#f59e0b" : "#9857b5"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="panel">
          <h3>Profit & Loss</h3>
          <p className="muted">Amounts in ₹ lakhs</p>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />

              <XAxis
                dataKey="year"
                tick={{ fontSize: 10 }}
                interval="preserveStartEnd"
              />

              <YAxis tick={{ fontSize: 11 }} width={50} />

              <ReferenceLine y={0} stroke="#64748b" />

              <Tooltip content={<FinancialTooltip />} />

              <Bar dataKey="profitLakhs" radius={[4, 4, 4, 4]}>
                {chartData.map((entry) => (
                  <Cell
                    key={entry.year}
                    fill={
                      entry.suspicious
                        ? "#f59e0b"
                        : entry.profit < 0
                        ? "#ef4444"
                        : "#16a34a"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </article>
      </div>

      <div className="chart-legend">
        <span>🟣 Revenue</span>
        <span>🟢 Profit</span>
        <span>🔴 Loss</span>
        <span>🟠 Requires verification</span>
      </div>

      {chartData
        .filter((record) => record.status !== "available")
        .map((record) => (
          <p className="chart-note" key={record.year}>
            FY {record.year}: Financial information is{" "}
            {record.status}. Blank bars do not represent zero.
          </p>
        ))}
    </section>
  );
}