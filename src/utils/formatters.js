// Convert financial values into Indian rupees
export function toRupees(value, unit) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }

  const multipliers = {
    rupees: 1,
    lakhs: 100000,
    crores: 10000000,
  };

  const multiplier = multipliers[unit];

  if (typeof multiplier !== "number") {
    return null;
  }

  const result = value * multiplier;

  return Number.isFinite(result) ? Math.round(result) : null;
}

// Display amounts in Indian currency
export function formatCurrency(value) {
  if (value == null || !Number.isFinite(value)) {
    return "Not available";
  }

  const sign = value < 0 ? "-" : "";
  const amount = Math.abs(value);

  if (amount >= 10000000) {
    return `${sign}₹${(amount / 10000000).toFixed(2)} Cr`;
  }

  if (amount >= 100000) {
    return `${sign}₹${(amount / 100000).toFixed(2)} L`;
  }

  return `${sign}₹${amount.toLocaleString("en-IN")}`;
}

// Normalize and validate filing dates
export function normalizeDate(date) {
  if (typeof date !== "string") return null;

  let normalized = date.trim();

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(normalized)) {
    const [day, month, year] = normalized.split("/");
    normalized = `${year}-${month}-${day}`;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    return null;
  }

  const parsed = new Date(normalized);

  if (Number.isNaN(parsed.getTime())) return null;

  return parsed.toISOString().slice(0, 10) === normalized
    ? normalized
    : null;
}