const PERIODS = [
  { value: '7d', days: 7, text: '7 days' },
  { value: '30d', days: 30, text: '30 days' },
  { value: '60d', days: 60, text: '60 days' },
  { value: '12m', days: 365, text: '12 months' },
] as const;

export type Period = (typeof PERIODS)[number]['value'];

export function readPeriod(value: unknown): Period | undefined {
  return PERIODS.find((period) => period.value === value)?.value;
}

// 끝난 축제는 앞으로의 기간에 나올 수 없어 지난 기간으로 찾는다.
export function periodOptions(isPast: boolean) {
  return PERIODS.map(({ value, text }) => ({
    value,
    label: `${isPast ? 'Past' : 'Next'} ${text}`,
  }));
}

// 앞으로의 기간은 오늘부터, 지난 기간은 어제까지 센다.
export function periodDates(
  value: Period,
  isPast: boolean,
  today = koreanDate(),
): { from: string; to: string } {
  const days = PERIODS.find((period) => period.value === value)!.days;
  return isPast
    ? { from: addDays(today, -days), to: addDays(today, -1) }
    : { from: today, to: addDays(today, days - 1) };
}

// 한국 날짜를 YYYY-MM-DD로 돌려준다.
export function koreanDate(): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(
    new Date(),
  );
}

function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
