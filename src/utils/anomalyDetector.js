import { formatCurrency } from "./formatters.js";

export function detectAnomalies(processedData) {
  const issues = [];
  const suspiciousYears = new Set();

  const { financials, filings } = processedData;

  // 1. Detect unusual revenue fluctuations
  for (let i = 1; i < financials.length - 1; i++) {
    const previous = financials[i - 1];
    const current = financials[i];
    const next = financials[i + 1];

    if (
      previous.status !== "available" ||
      current.status !== "available" ||
      next.status !== "available" ||
      previous.revenue <= 0 ||
      current.revenue <= 0 ||
      next.revenue <= 0
    ) {
      continue;
    }

    const drop =
      ((previous.revenue - current.revenue) /
        previous.revenue) * 100;

    const recovery =
      ((next.revenue - current.revenue) /
        current.revenue) * 100;

    // Flag a sharp decline followed by a large recovery
    if (drop >= 90 && recovery >= 500) {
      suspiciousYears.add(current.year);

      issues.push({
        type: "Financial anomaly",
        severity: "high",
        year: current.year,
        filingId: current.filingId,
        message:
          `FY ${current.year} revenue dropped by ` +
          `${drop.toFixed(2)}% and recovered sharply ` +
          `in the following year.`,
        handling:
          "Reported values retained. Possible unit mismatch " +
          "or unusual business event requires verification.",
      });
    }
  }

  // 2. Detect inconsistent loan chronology
  const registrations = filings.filter(
    (filing) => filing.form === "Loan registered"
  );

  const repayments = filings.filter(
    (filing) => filing.form === "Loan repaid"
  );

  repayments.forEach((repayment) => {
    if (
      !repayment.filed ||
      typeof repayment.lender !== "string" ||
      !repayment.lender.trim() ||
      !Number.isFinite(repayment.amount_inr) ||
      repayment.amount_inr <= 0
    ) {
      return;
    }

    const matchingLoans = registrations.filter(
      (loan) =>
        typeof loan.lender === "string" &&
        loan.lender.trim().toLowerCase() ===
          repayment.lender.trim().toLowerCase() &&
        loan.amount_inr === repayment.amount_inr &&
        loan.filed
    );

    if (matchingLoans.length === 0) {
      issues.push({
        type: "Unmatched repayment",
        severity: "medium",
        filingId: repayment.id,
        message:
          `No matching loan registration found for ` +
          `${repayment.id}.`,
        handling:
          "Repayment retained. Loan relationship is unverified.",
      });

      return;
    }

    const earlierRegistration = matchingLoans.some(
      (loan) => loan.filed <= repayment.filed
    );

    if (!earlierRegistration) {
      const loan = matchingLoans[0];

      issues.push({
        type: "Loan chronology inconsistency",
        severity: "high",
        filingId: repayment.id,
        message:
          `${formatCurrency(repayment.amount_inr)} repayment ` +
          `to ${repayment.lender} was recorded on ` +
          `${repayment.filed}, before the matching ` +
          `registration on ${loan.filed}.`,
        handling:
          "Original dates retained. Loan relationship " +
          "and repayment status require verification.",
      });
    }
  });

  // 3. Mark suspicious financial years
  const updatedFinancials = financials.map((record) => ({
    ...record,
    suspicious: suspiciousYears.has(record.year),
  }));

  // 4. Return combined results
  return {
    ...processedData,
    financials: updatedFinancials,
    latest:
      updatedFinancials[updatedFinancials.length - 1] || null,
    issues: [...processedData.issues, ...issues],
    anomalies: issues,
  };
}