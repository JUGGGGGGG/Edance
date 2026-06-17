/** Format a whole-dollar amount, e.g. 1234 -> "$1,234". */
export function money(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US')
}
