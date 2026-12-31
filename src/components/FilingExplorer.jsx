import { useState } from "react";
import { Search, FileText, ChevronDown } from "lucide-react";

import { formatCurrency } from "../utils/formatters.js";

const PAGE_SIZE = 10;

export default function FilingExplorer({ filings }) {
  const [search, setSearch] = useState("");
  const [formFilter, setFormFilter] = useState("all");
  const [page, setPage] = useState(1);

  const forms = [...new Set(
    filings.map((filing) => filing.form)
  )].sort();

  const filtered = filings.filter((filing) => {
    const query = search.trim().toLowerCase();

    const searchableText = [
      filing.id,
      filing.form,
      filing.filed,
      filing.financial_year,
      filing.name,
      filing.lender,
      filing.note,
      ...(Array.isArray(filing.directors) ? filing.directors : []),
    ]
      .join(" ")
      .toLowerCase();

    return (
      searchableText.includes(query) &&
      (formFilter === "all" || filing.form === formFilter)
    );
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleFilings = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <section className="panel explorer-section" id="filings">
      <div className="section-heading">
        <h2>
          <FileText size={22} /> Filing Explorer
        </h2>

        <p>Search and inspect the processed filing records.</p>
      </div>

      <div className="explorer-controls">
        <div className="search-box">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search filings, years, directors..."
            aria-label="Search filings"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          aria-label="Filter by filing type"
          value={formFilter}
          onChange={(event) => {
            setFormFilter(event.target.value);
            setPage(1);
          }}
        >
          <option value="all">All filing types</option>

          {forms.map((form) => (
            <option key={form} value={form}>
              {form}
            </option>
          ))}
        </select>
      </div>

      <p className="muted">
        Showing {visibleFilings.length} of {filtered.length} records
      </p>

      <div className="filing-list">
        {visibleFilings.length === 0 && (
          <div className="empty-state">
            <Search size={30} />
            <h3>No matching filings</h3>
            <p>Try another search term or filing type.</p>
          </div>
        )}

        {visibleFilings.map((filing, index) => (
          <details
            className="filing-record"
            key={`${filing.id}-${index}`}
          >
            <summary>
              <div className="filing-icon">
                <FileText size={20} />
              </div>

              <div className="filing-info">
                <strong>{filing.form}</strong>

                <small>
                  {filing.id} · {filing.filed || "Unknown date"}
                </small>
              </div>

              {filing.note && (
                <span className="filing-tag">
                  {filing.note}
                </span>
              )}

              <ChevronDown size={18} />
            </summary>

            <div className="filing-details">
              {filing.form === "Accounts" && (
                <div className="filing-financials">
                  <div>
                    <small>Normalized revenue</small>
                    <strong>
                      {formatCurrency(filing.revenueInr)}
                    </strong>
                  </div>

                  <div>
                    <small>Normalized profit</small>
                    <strong>
                      {formatCurrency(filing.profitInr)}
                    </strong>
                  </div>
                </div>
              )}

              <pre>{JSON.stringify(filing, null, 2)}</pre>
            </div>
          </details>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="secondary-btn"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
          >
            Previous
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button
            className="secondary-btn"
            disabled={currentPage === totalPages}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}