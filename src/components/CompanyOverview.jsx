import {
  Building2,
  CalendarDays,
  TrendingUp,
  Wallet,
  Percent,
  FileText,
  AlertTriangle,
} from "lucide-react";

import { formatCurrency } from "../utils/formatters.js";

export default function CompanyOverview({ data }) {
  const { company, incorporation, latest } = data;

  const metrics = [
    {
      title: "Reported Revenue",
      value: formatCurrency(latest?.revenue),
      icon: TrendingUp,
      color: "purple",
    },
    {
      title: "Reported Profit",
      value: formatCurrency(latest?.profit),
      icon: Wallet,
      color: latest?.profit < 0 ? "red" : "green",
    },
    {
      title: "Profit Margin",
      value:
        latest?.margin != null
          ? `${latest.margin.toFixed(2)}%`
          : "Not available",
      icon: Percent,
      color: "blue",
    },
    {
      title: "Unique Filings",
      value: data.totalCleanFilings,
      icon: FileText,
      color: "orange",
    },
  ];

  return (
    <section className="overview-section">
      <div className="company-banner">
        <div className="company-symbol">
          <Building2 size={36} />
        </div>

        <div className="company-details">
          <span className="eyebrow">COMPANY INTELLIGENCE</span>

          <h2>{company}</h2>

          <div className="company-meta">
            <span>
              <CalendarDays size={16} />
              Incorporated: {incorporation?.filed || "Unknown"}
            </span>

            <span>
              Initial capital:{" "}
              {formatCurrency(incorporation?.capital_inr)}
            </span>
          </div>
        </div>

        <span className="fy-tag">
          FY {latest?.year || "Unavailable"}
        </span>
      </div>

      {latest?.suspicious && (
        <div className="warning-banner">
          <AlertTriangle size={20} />
          Latest financial figures require verification.
        </div>
      )}

      <div className="metrics-grid">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <article className="metric-card" key={metric.title}>
              <div className={`metric-icon ${metric.color}`}>
                <Icon size={22} />
              </div>

              <p>{metric.title}</p>
              <h3>{metric.value}</h3>

              <small>
                {metric.title === "Unique Filings"
                  ? `From ${data.totalRawFilings} raw records`
                  : `FY ${latest?.year || "Unavailable"}`}
              </small>
            </article>
          );
        })}
      </div>
    </section>
  );
}