const formatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

// YYYY-MM-DD 두 개를 'Nov 26 – Dec 25, 2026'처럼 적는다.
export function formatPeriod(startDate: string, endDate: string): string {
  return formatter.formatRange(new Date(startDate), new Date(endDate));
}
