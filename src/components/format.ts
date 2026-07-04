/** Format a whole-dollar amount, e.g. 1234 -> "$1,234". */
export function money(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US')
}

/** Compact for big market caps, e.g. 1234567 -> "$1.2M". */
export function compactMoney(n: number): string {
  if (n < 10000) return money(n)
  return (
    '$' +
    new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(Math.round(n))
  )
}

/** Whole-number count with separators, e.g. 12345.6 -> "12,346". */
export function count(n: number): string {
  return Math.round(n).toLocaleString('en-US')
}
