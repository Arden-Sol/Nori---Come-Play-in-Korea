// 날짜는 모두 YYYY-MM-DD, 달은 YYYY-MM이다. today에는 한국 날짜를 넣는다.

// API의 festivalCalendar가 받는 범위와 같다.
const MAX_MONTHS_AHEAD = 12;

type SearchParams = Record<string, string | string[] | undefined>;

export type CalendarView = {
  month: string;
  // 날짜를 고르지 않고 다른 달을 보면 없다.
  day?: string | undefined;
};

// 주소에서 보는 달과 고른 날짜를 읽는다. 잘못되었거나 볼 수 없는 때면 이번 달과 오늘이다.
export function readCalendarView(
  params: SearchParams,
  today: string,
): CalendarView {
  const { month, day } = params;
  const thisMonth = today.slice(0, 7);
  const current = { month: thisMonth, day: today };

  const selected = viewableMonths(today).find((value) => value === month);
  if (!selected) return current;
  if (day === undefined) {
    return selected === thisMonth ? current : { month: selected };
  }
  const selectedDay = datesOf(selected).find((date) => date === day);
  if (!selectedDay || selectedDay < today) return current;
  return { month: selected, day: selectedDay };
}

export function calendarHref({ month, day }: CalendarView): string {
  const params = new URLSearchParams({ month });
  if (day) params.set('day', day);
  return `/festivals/calendar?${params}`;
}

// 앞뒤의 달. 볼 수 없는 달이면 undefined
export function adjacentMonths(month: string, today: string) {
  const months = viewableMonths(today);
  const index = months.indexOf(month);
  return { previous: months[index - 1], next: months[index + 1] };
}

// 일요일부터 토요일까지 한 줄씩. 그 달이 아닌 칸은 null이다.
export function weeksOf(month: string): (string | null)[][] {
  const dates = datesOf(month);
  const firstWeekday = toDate(dates[0]!).getUTCDay();
  const cells = [...Array<null>(firstWeekday).fill(null), ...dates];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, index) =>
    cells.slice(index * 7, index * 7 + 7),
  );
}

// 'January 2027'
export function formatMonth(month: string): string {
  return format(`${month}-01`, { year: 'numeric', month: 'long' });
}

// 'Wednesday, January 6, 2027'
export function formatFullDate(date: string): string {
  return format(date, { dateStyle: 'full' });
}

// 'Wed, Jan 6'
export function formatShortDate(date: string): string {
  return format(date, { weekday: 'short', month: 'short', day: 'numeric' });
}

function viewableMonths(today: string): string[] {
  const [year, month] = today.split('-').map(Number) as [number, number];
  return Array.from({ length: MAX_MONTHS_AHEAD + 1 }, (_, index) =>
    new Date(Date.UTC(year, month - 1 + index, 1)).toISOString().slice(0, 7),
  );
}

function datesOf(month: string): string[] {
  const [year, monthNumber] = month.split('-').map(Number) as [number, number];
  // 다음 달의 0일은 이 달의 마지막 날이다.
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  return Array.from(
    { length: lastDay },
    (_, index) => `${month}-${String(index + 1).padStart(2, '0')}`,
  );
}

function format(date: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-US', {
    ...options,
    timeZone: 'UTC',
  }).format(toDate(date));
}

function toDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}
