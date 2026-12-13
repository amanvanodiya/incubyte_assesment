/** Format numeric or decimal string price amounts in Indian Rupees (INR). */
export function formatRupees(amount: number | string, decimals = 2): string {
  const value = Number(amount);
  const safeValue = Number.isFinite(value) ? value : 0;
  return `₹${safeValue.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}
