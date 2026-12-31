import { useState } from "react";

import {
  ShieldCheck,
  AlertTriangle,
  Info,
  AlertCircle,
} from "lucide-react";

const handlingRules = {
  "Duplicate filing":
    "Repeated record excluded after date normalization.",

  "Date normalization":
    "Date converted to a consistent YYYY-MM-DD format.",

  "Unit normalization":
    "Financial amounts converted into Indian rupees.",

  "Missing financial year":
    "Displayed as unavailable rather than zero.",

  "Revised accounts":
    "Explicitly revised accounts used for financial calculations. Original filings retained.",

  "Conflicting accounts":
    "Financial values withheld until records can be verified.",

  "Invalid financial value":
    "Invalid financial values treated as unavailable.",

  "Invalid date":
    "Invalid date treated as unknown.",

  "Invalid record":
    "Record excluded from processed results.",

  "Invalid financial year":
    "Record excluded from financial calculations.",

  "Conflicting filing ID":
    "Conflicting records retained and flagged for review.",
};

export default function DataQuality({ issues }) {
  const [filter, setFilter] = useState("all");

  const counts = {
    high: issues.filter((issue) => issue.severity === "high").length,
    medium: issues.filter((issue) => issue.severity === "medium").length,
    info: issues.filter((issue) => issue.severity === "info").length,
  };

  const filteredIssues = issues
    .filter(
      (issue) => filter === "all" || issue.severity === filter
    )
    .sort((a, b) => {
      const order = { high: 0, medium: 1, info: 2 };

      return order[a.severity] - order[b.severity];
    });

  return (
    <section className="panel quality-section" id="quality">
      <div className="section-heading">
        <h2>
          <ShieldCheck size={23} /> Data Quality Centre
        </h2>

        <p>
          Understand the limitations of the source data and
          how each issue was handled.
        </p>
      </div>

      <div className="quality-stats">
        <div className="quality-stat high">
          <AlertCircle size={22} />
          <strong>{counts.high}</strong>
          <span>Needs verification</span>
        </div>

        <div className="quality-stat medium">
          <AlertTriangle size={22} />
          <strong>{counts.medium}</strong>
          <span>Warnings</span>
        </div>

        <div className="quality-stat info">
          <Info size={22} />
          <strong>{counts.info}</strong>
          <span>Processing notes</span>
        </div>
      </div>

      <div className="filter-buttons">
        {[
          ["all", "All findings"],
          ["high", "High priority"],
          ["medium", "Warnings"],
          ["info", "Processing notes"],
        ].map(([value, label]) => (
          <button
            key={value}
            className={`filter-btn ${
              filter === value ? "active" : ""
            }`}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="issues-list">
        {filteredIssues.length === 0 && (
          <p className="empty-state">
            No findings in this category.
          </p>
        )}

        {filteredIssues.map((issue, index) => (
          <article
            className={`issue-card ${issue.severity}`}
            key={`${issue.type}-${index}`}
          >
            <div className="issue-heading">
              <h4>{issue.type}</h4>

              <span className={`severity-tag ${issue.severity}`}>
                {issue.severity}
              </span>
            </div>

            <p>{issue.message}</p>

            <div className="issue-handling">
              <strong>How we handled it:</strong>

              <p>
                {issue.handling ||
                  handlingRules[issue.type] ||
                  "Record retained for further review."}
              </p>
            </div>
          </article>
        ))}
      </div>

      <p className="muted">
        Automated checks cannot independently verify the
        accuracy of official filings.
      </p>
    </section>
  );
}