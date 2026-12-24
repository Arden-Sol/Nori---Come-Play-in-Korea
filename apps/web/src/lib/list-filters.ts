import { type Period, readPeriod } from './period';

// 주소에 담는 이름. 고른 차례와 상관없이 이 순서로 적는다.
const FILTER_NAMES = [
  'q',
  'region',
  'category',
  'status',
  'period',
  'from',
  'to',
  'sort',
] as const;

// 목록의 조건. 고르지 않은 조건은 넣지 않는다.
export type ListFilters = {
  [Name in Exclude<(typeof FILTER_NAMES)[number], 'period'>]?:
    string | undefined;
} & { period?: Period | undefined };

// 고르는 칸 하나. options에는 API에 보낼 값을 적는다.
export type SelectField = {
  name: 'region' | 'category' | 'status' | 'sort';
  label: string;
  // 아무것도 고르지 않았을 때 보여줄 글
  defaultLabel: string;
  // 종료된 축제를 고른 동안 defaultLabel 대신 보여줄 글
  endedLabel?: string;
  options: readonly { value: string; label: string }[];
};

type SearchParams = Record<string, string | string[] | undefined>;

export const MAX_SEARCH_LENGTH = 100;

// 주소에서 조건을 읽는다. 잘못된 값이 들어 있으면 그 조건만 뺀다.
export function readFilters(
  params: SearchParams,
  selects: readonly SelectField[],
  hasDates: boolean,
): ListFilters {
  const filters: ListFilters = {};

  const q = readText(params.q)?.trim();
  if (q && q.length <= MAX_SEARCH_LENGTH && !q.includes('\0')) filters.q = q;

  for (const { name, options } of selects) {
    const selected = options.find(({ value }) => value === params[name]);
    if (selected) filters[name] = selected.value;
  }

  if (hasDates) {
    const from = readDate(params.from);
    const to = readDate(params.to);
    if (!isReversed(from, to)) {
      if (from) filters.from = from;
      if (to) filters.to = to;
    }
    // 직접 고른 날짜가 있으면 날짜를 쓴다.
    if (!hasCustomDates(filters)) filters.period = readPeriod(params.period);
  }
  return filters;
}

export function hasFilters(filters: ListFilters): boolean {
  return FILTER_NAMES.some((name) => filters[name]);
}

export function hasCustomDates({ from, to }: ListFilters): boolean {
  return Boolean(from || to);
}

export function isReversed(from?: string, to?: string): boolean {
  return Boolean(from && to && to < from);
}

// 고른 조건과 페이지 번호를 담은 목록의 주소. 첫 페이지의 번호는 적지 않는다.
export function listHref(
  basePath: string,
  filters: ListFilters,
  page = 1,
): string {
  const params = new URLSearchParams();
  for (const name of FILTER_NAMES) {
    const value = filters[name];
    if (value) params.set(name, value);
  }
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

function readText(value: string | string[] | undefined): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

// 2월 30일처럼 없는 날짜와 API가 받지 않는 0년은 뺀다.
function readDate(value: string | string[] | undefined): string | undefined {
  const text = readText(value);
  if (!text || !/^\d{4}-\d{2}-\d{2}$/.test(text) || text < '0001') return;
  const date = new Date(`${text}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return;
  return date.toISOString().startsWith(text) ? text : undefined;
}
