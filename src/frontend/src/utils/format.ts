/**
 * Format bigint e8s value as ICP (divide by 100_000_000)
 */
export function formatICP(e8s: bigint): string {
  const icp = Number(e8s) / 100_000_000;
  return icp.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Format bigint e8s value as Indian Rupees (₹)
 * Divides by 100_000_000 (treating stored values as e8s-style units)
 */
export function formatINR(e8s: bigint): string {
  const inr = Number(e8s) / 100_000_000;
  return inr.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Convert ICP (as string or number) to e8s bigint
 */
export function icpToE8s(icp: string | number): bigint {
  const value = typeof icp === "string" ? Number.parseFloat(icp) : icp;
  if (Number.isNaN(value) || value < 0) return BigInt(0);
  return BigInt(Math.round(value * 100_000_000));
}

/**
 * Format nanosecond timestamp to readable date
 */
export function formatDate(ns: bigint): string {
  const ms = Number(ns) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Truncate principal string for display
 */
export function truncatePrincipal(principal: string): string {
  if (principal.length <= 16) return principal;
  return `${principal.slice(0, 8)}...${principal.slice(-6)}`;
}
