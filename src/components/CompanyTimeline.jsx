import {
  Building2,
  Users,
  Landmark,
  TrendingUp,
  FileText,
  AlertTriangle,
  CalendarDays,
} from "lucide-react";

import { formatCurrency } from "../utils/formatters.js";

function describeFiling(filing) {
  switch (filing.form) {
    case "Incorporation":
      return {
        icon: Building2,
        title: "Company established",
        description:
          `Incorporated with ${formatCurrency(filing.capital_inr)} ` +
          `initial capital. Founding directors: ` +
          `${Array.isArray(filing.directors)
            ? filing.directors.join(", ")
            : "Not available"}.`,
      };

    case "Share allotment":
      return {
        icon: TrendingUp,
        title: "Capital raised",
        description:
          `${formatCurrency(filing.raised_inr)} raised through ` +
          `${filing.shares ?? "an unspecified number of"} shares.`,
      };

    case "Loan registered":
      return {
        icon: Landmark,
        title: "Loan registered",
        description:
          `${formatCurrency(filing.amount_inr)} loan registered ` +
          `with ${filing.lender || "an unspecified lender"}.`,
      };

    case "Loan repaid":
      return {
        icon: Landmark,
        title: "Loan repayment reported",
        description:
          `${formatCurrency(filing.amount_inr)} repayment reported ` +
          `to ${filing.lender || "an unspecified lender"}.`,
      };

    case "Director joined":
      return {
        icon: Users,
        title: "New director appointed",
        description: `${filing.name || "Unnamed director"} joined the company.`,
      };

    case "Director left":
      return {
        icon: Users,
        title: "Director departure",
        description: `${filing.name || "Unnamed director"} left the company.`,
      };

    case "Annual return":
      return {
        icon: FileText,
        title: "Annual return filed",
        description:
          `${filing.shareholders ?? "Unknown number of"} shareholders ` +
          `reported for FY ${filing.financial_year || "unknown"}.`,
      };

    default:
      return {
        icon: FileText,
        title: filing.form,
        description: "Corporate filing recorded.",
      };
  }
}

export default function CompanyTimeline({ data }) {
  const groups = new Map();

  function addEvent(year, event) {
    if (!groups.has(year)) {
      groups.set(year, []);
    }

    groups.get(year).push(event);
  }

  // Corporate events grouped by filing date
  data.filings
    .filter((filing) => filing.form !== "Accounts")
    .forEach((filing) => {
      const year = filing.filed?.slice(0, 4) || "Unknown";
      const event = describeFiling(filing);

      addEvent(year, {
        ...event,
        date: filing.filed || "Unknown date",
        id: filing.id,
        warning: data.anomalies.some(
          (issue) => issue.filingId === filing.id
        ),
      });
    });

  // Financial events grouped by financial year ending
  data.financials.forEach((record) => {
    const year = String(Number(record.year.slice(0, 4)) + 1);

    const unavailable = record.status !== "available";

    addEvent(year, {
      icon: unavailable || record.suspicious
        ? AlertTriangle
        : TrendingUp,

      title: `FY ${record.year} financial results`,

      description: unavailable
        ? `Financial information is ${record.status}.`
        : `Revenue of ${formatCurrency(record.revenue)} and ` +
          `${record.profit < 0 ? "loss" : "profit"} of ` +
          `${formatCurrency(Math.abs(record.profit))}.`,

      date: `FY ${record.year}`,
      id: record.filingId || record.year,
      warning: unavailable || record.suspicious,
    });
  });

  const years = [...groups.keys()].sort((a, b) => {
    if (a === "Unknown") return 1;
    if (b === "Unknown") return -1;
    return Number(b) - Number(a);
  });

  return (
    <section className="panel timeline-section" id="timeline">
      <div className="section-heading">
        <h2>
          <CalendarDays size={22} /> Company's Story
        </h2>

        <p>
          Financial results by financial year ending and
          corporate events by filing year.
        </p>
      </div>

      {years.length === 0 && (
        <p className="muted">No company events are available.</p>
      )}

      <div className="timeline">
        {years.map((year) => (
          <div className="timeline-year" key={year}>
            <div className="year-label">{year}</div>

            <div className="year-events">
              {groups.get(year).map((event, index) => {
                const Icon = event.icon;

                return (
                  <article
                    className={`timeline-event ${
                      event.warning ? "event-warning" : ""
                    }`}
                    key={`${event.id}-${index}`}
                  >
                    <div className="event-icon">
                      <Icon size={20} />
                    </div>

                    <div className="event-content">
                      <small>{event.date}</small>
                      <h4>{event.title}</h4>
                      <p>{event.description}</p>

                      {event.warning && (
                        <span className="warning-text">
                          Requires attention
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}