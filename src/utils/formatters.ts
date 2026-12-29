/** Format only for display; the engine keeps unrounded numeric values. */
export const formatINR = (value: number | null): string => value === null ? 'Unavailable'
  : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value)
export const formatPercent = (value: number | null): string => value === null ? 'Unavailable' : value.toFixed(2) + '%'
