import { toRupees, normalizeDate } from "./formatters.js";

export function processFilings(data) {
  const issues = [];
  const filings = [];
  const seen = new Map();

  // 1. Validate dataset structure
  if (!data || !Array.isArray(data.filings)) {
    throw new Error("Invalid dataset: filings array is required.");
  }

  // 2. Clean and normalize records
  data.filings.forEach((raw, index) => {
    if (!raw || typeof raw !== "object" || !raw.id || !raw.form) {
      issues.push({
        type: "Invalid record",
        severity: "high",
        message: `Record ${index + 1} is missing required fields.`,
      });
      return;
    }

    const date = normalizeDate(raw.filed);

    if (!date) {
      issues.push({
        type: "Invalid date",
        severity: "high",
        message: `${raw.id} contains an invalid filing date.`,
      });
    } else if (date !== raw.filed) {
      issues.push({
        type: "Date normalization",
        severity: "info",
        message: `${raw.id}: ${raw.filed} converted to ${date}.`,
      });
    }

    const filing = {
      ...raw,
      filed: date,
    };

    // 3. Detect duplicate filing IDs
    const signature = JSON.stringify(
      Object.keys(filing)
        .sort()
        .map((key) => [key, filing[key]])
    );

    if (seen.has(filing.id)) {
      const signatures = seen.get(filing.id);

      if (signatures.has(signature)) {
        issues.push({
          type: "Duplicate filing",
          severity: "medium",
          message: `${filing.id} was duplicated. Repeated record excluded.`,
        });
        return;
      }

      issues.push({
        type: "Conflicting filing ID",
        severity: "high",
        message: `${filing.id} has conflicting records requiring verification.`,
      });

      signatures.add(signature);
    } else {
      seen.set(filing.id, new Set([signature]));
    }

    // 4. Normalize financial units
    if (filing.form === "Accounts") {
      filing.revenueInr = toRupees(raw.revenue, raw.unit);
      filing.profitInr = toRupees(raw.profit, raw.unit);

      if (raw.unit === "lakhs" || raw.unit === "crores") {
        issues.push({
          type: "Unit normalization",
          severity: "info",
          message: `${raw.id}: ${raw.unit} converted to rupees.`,
        });
      }

      if (filing.revenueInr === null || filing.profitInr === null) {
        issues.push({
          type: "Invalid financial value",
          severity: "high",
          message: `${raw.id} contains invalid amounts or units.`,
        });
      }
    }

    filings.push(filing);
  });

  // 5. Sort filings chronologically
  filings.sort((a, b) =>
    (a.filed || "9999").localeCompare(b.filed || "9999")
  );

  // 6. Group accounts by financial year
  const accountsByYear = new Map();

  filings
    .filter((filing) => filing.form === "Accounts")
    .forEach((filing) => {
      const year = filing.financial_year;

      if (
        typeof year !== "string" ||
        !/^\d{4}-\d{2}$/.test(year) ||
        Number(year.slice(5)) !== (Number(year.slice(0, 4)) + 1) % 100
      ) {
        issues.push({
          type: "Invalid financial year",
          severity: "high",
          message: `${filing.id} has an invalid financial year.`,
        });
        return;
      }

      if (!accountsByYear.has(year)) {
        accountsByYear.set(year, []);
      }

      accountsByYear.get(year).push(filing);
    });

  // 7. Select original or revised accounts
  const selectedAccounts = new Map();

  accountsByYear.forEach((records, year) => {
    const revised = records.filter(
      (record) =>
        String(record.note || "").trim().toLowerCase() === "revised"
    );

    let selected = null;

    if (records.length === 1) {
      selected = records[0];
    } else if (revised.length === 1 && revised[0].filed) {
      selected = revised[0];

      issues.push({
        type: "Revised accounts",
        severity: "medium",
        message: `FY ${year}: revised filing ${selected.id} selected. Original records retained.`,
      });
    } else {
      issues.push({
        type: "Conflicting accounts",
        severity: "high",
        message: `FY ${year}: multiple accounts require verification.`,
      });
    }

    selectedAccounts.set(year, selected);
  });

  // 8. Identify missing financial years
  const financials = [];

  const years = [...accountsByYear.keys()]
    .map((year) => Number(year.slice(0, 4)))
    .sort((a, b) => a - b);

  if (years.length > 0) {
    const startYear = years[0];
    const endYear = years[years.length - 1];

    for (let year = startYear; year <= endYear; year++) {
      const financialYear =
        `${year}-${String(year + 1).slice(-2)}`;

      const account = selectedAccounts.get(financialYear);

      if (!account) {
        const missing = !accountsByYear.has(financialYear);

        financials.push({
          year: financialYear,
          revenue: null,
          profit: null,
          margin: null,
          status: missing ? "missing" : "conflicting",
        });

        if (missing) {
          issues.push({
            type: "Missing financial year",
            severity: "high",
            message: `No accounts available for FY ${financialYear}.`,
          });
        }

        continue;
      }

      const revenue = account.revenueInr;
      const profit = account.profitInr;

      financials.push({
        year: financialYear,
        revenue,
        profit,
        margin:
          revenue > 0 && profit !== null
            ? (profit / revenue) * 100
            : null,
        filingId: account.id,
        status:
          revenue === null || profit === null
            ? "invalid"
            : "available",
      });
    }
  }

  // 9. Extract company information
  const incorporation = filings.find(
    (filing) => filing.form === "Incorporation"
  );

  const latest = financials[financials.length - 1] || null;

  // 10. Return processed data
  return {
    company: data.company || "Unknown company",
    incorporation: incorporation || null,
    totalRawFilings: data.filings.length,
    totalCleanFilings: filings.length,
    filings,
    financials,
    latest,
    issues,
  };
}