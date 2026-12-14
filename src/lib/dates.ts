/** Local-time date keys (YYYY-MM-DD). All "now" values are injected so logic is testable. */
export function toDateKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

/** The last `n` date keys, oldest first, ending with today. */
export function lastNDateKeys(n: number, now: Date): string[] {
  return Array.from({ length: n }, (_, i) => toDateKey(addDays(now, i - (n - 1))));
}
