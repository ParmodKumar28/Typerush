/** Formats a date as YYYY-MM-DD in the user's local time zone. */
export function toLocalDateKey(date: Date): string {
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().split("T")[0];
}
