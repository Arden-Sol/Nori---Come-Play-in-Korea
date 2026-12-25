'use client';

import { useRouter } from 'next/navigation';
import {
  type ChangeEvent,
  createContext,
  type FormEvent,
  type ReactNode,
  startTransition,
  useContext,
  useId,
  useOptimistic,
  useRef,
  useState,
} from 'react';
import { RegionMap } from '@/components/RegionMap';
import {
  hasCustomDates,
  hasFilters,
  isReversed,
  listHref,
  type ListFilters,
  MAX_SEARCH_LENGTH,
  type SelectField,
} from '@/lib/list-filters';
import { periodOptions, readPeriod } from '@/lib/period';
import { primaryButton } from '@/styles/common.css';
import * as styles from './ItemFilters.css';

// 연도를 한 자리씩 입력하는 동안의 0002년 같은 날짜를 걸러낸다.
const MIN_DATE = '2000-01-01';
// 날짜를 직접 골랐을 때 기간 칸에만 보여주는 값. 주소에는 담지 않는다.
const CUSTOM_DATES = 'custom';

type ItemFiltersProps = {
  basePath: string;
  filters: ListFilters;
  selects: readonly SelectField[];
  hasDates: boolean;
  // 조건에 맞는 목록. 이 안에서도 ClearFiltersButton을 쓸 수 있다.
  children: ReactNode;
};

const ClearFiltersContext = createContext<() => void>(() => {});

// 고른 조건을 주소에 담는다. 목록은 주소를 보고 서버에서 다시 그린다.
export function ItemFilters({
  basePath,
  filters,
  selects,
  hasDates,
  children,
}: ItemFiltersProps) {
  const id = useId();
  const router = useRouter();
  const searchArea = useRef<HTMLElement>(null);
  // 목록을 다시 불러오는 동안에도 방금 고른 값을 바로 보여준다.
  const [current, setCurrent] = useOptimistic(filters);
  const [search, setSearch] = useDraft(filters.q);
  const [from, setFrom] = useDraft(filters.from);
  const [to, setTo] = useDraft(filters.to);
  const [isDatesOpen, setIsDatesOpen] = useDatesOpen(hasCustomDates(filters));
  const hasDateError = isReversed(from, to);
  const isEnded = current.status === 'ENDED';
  const region = selects
    .find(({ name }) => name === 'region')
    ?.options.find(({ value }) => value === current.region);

  // 조건을 바꾸면 첫 페이지부터 다시 보여준다.
  function apply(changes: ListFilters) {
    const next = { ...current, ...changes };
    startTransition(() => {
      setCurrent(next);
      router.push(listHref(basePath, next), { scroll: false });
    });
  }

  // 아직 적용하지 않은 입력값도 함께 지운다.
  function clear() {
    setSearch('');
    closeDates();
    startTransition(() => {
      setCurrent({});
      router.push(basePath, { scroll: false });
    });
    // 누른 버튼이 사라지므로 키보드의 위치를 조건이 있는 곳으로 옮긴다.
    searchArea.current?.focus({ preventScroll: true });
  }

  // 적용하지 않은 날짜는 버린다.
  function closeDates(dates: ListFilters = {}) {
    setFrom(dates.from ?? '');
    setTo(dates.to ?? '');
    setIsDatesOpen(false);
  }

  function changePeriod({ target }: ChangeEvent<HTMLSelectElement>) {
    closeDates();
    apply({
      period: readPeriod(target.value),
      from: undefined,
      to: undefined,
    });
  }

  function applySearch(event: FormEvent) {
    event.preventDefault();
    apply({ q: search.trim() });
  }

  function changeDate(
    { target }: ChangeEvent<HTMLInputElement>,
    name: 'from' | 'to',
  ) {
    const dates = { from, to, [name]: target.value };
    if (name === 'from') setFrom(target.value);
    else setTo(target.value);
    // 날짜를 다 입력하지 않았거나 끝 날짜가 더 빠르면 적용하지 않는다.
    if (!target.validity.valid || isReversed(dates.from, dates.to)) return;
    // 날짜를 모두 지웠을 때는 고른 기간도 없는 상태가 된다.
    apply({ ...dates, period: undefined });
  }

  function renderSelect({
    name,
    label,
    defaultLabel,
    endedLabel = defaultLabel,
    options,
  }: SelectField) {
    return (
      <div key={name}>
        <label htmlFor={`${id}-${name}`} className={styles.label}>
          {label}
        </label>
        <select
          id={`${id}-${name}`}
          value={current[name] ?? ''}
          onChange={(event) => apply({ [name]: event.target.value })}
          className={styles.control}
        >
          <option value="">{isEnded ? endedLabel : defaultLabel}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <ClearFiltersContext value={clear}>
      <search ref={searchArea} tabIndex={-1} className={styles.layout}>
        <div className={styles.filters}>
          <form onSubmit={applySearch} className={styles.search}>
            <div className={styles.searchField}>
              <label htmlFor={`${id}-q`} className={styles.label}>
                Search by name or address
              </label>
              <input
                id={`${id}-q`}
                type="search"
                name="q"
                value={search}
                maxLength={MAX_SEARCH_LENGTH}
                onChange={(event) => setSearch(event.target.value)}
                className={styles.control}
              />
            </div>
            <button type="submit" className={primaryButton}>
              Search
            </button>
          </form>
          <div className={styles.fields}>
            {selects.filter(({ name }) => name !== 'sort').map(renderSelect)}
            {hasDates && (
              <div>
                <label htmlFor={`${id}-period`} className={styles.label}>
                  When
                </label>
                <select
                  id={`${id}-period`}
                  value={
                    hasCustomDates(current)
                      ? CUSTOM_DATES
                      : (current.period ?? '')
                  }
                  onChange={changePeriod}
                  className={styles.control}
                >
                  <option value="">Any time</option>
                  {periodOptions(isEnded).map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                  {hasCustomDates(current) && (
                    <option value={CUSTOM_DATES}>Custom dates</option>
                  )}
                </select>
              </div>
            )}
            {selects.filter(({ name }) => name === 'sort').map(renderSelect)}
          </div>
          <div className={styles.buttons}>
            {hasDates && (
              <button
                type="button"
                aria-expanded={isDatesOpen}
                onClick={() =>
                  isDatesOpen ? closeDates(current) : setIsDatesOpen(true)
                }
                className={styles.button}
              >
                Choose dates
              </button>
            )}
            {hasFilters(current) && <ClearFiltersButton />}
          </div>
          {isDatesOpen && (
            <div className={styles.fields}>
              {(
                [
                  ['from', 'From', from],
                  ['to', 'To', to],
                ] as const
              ).map(([name, label, value]) => (
                <div key={name}>
                  <label htmlFor={`${id}-${name}`} className={styles.label}>
                    {label}
                  </label>
                  <input
                    id={`${id}-${name}`}
                    type="date"
                    min={MIN_DATE}
                    value={value}
                    onChange={(event) => changeDate(event, name)}
                    aria-invalid={hasDateError}
                    aria-describedby={
                      hasDateError ? `${id}-date-error` : undefined
                    }
                    className={styles.control}
                  />
                </div>
              ))}
            </div>
          )}
          {hasDateError && (
            <p id={`${id}-date-error`} role="alert" className={styles.error}>
              The end date is before the start date. Please choose a later end
              date.
            </p>
          )}
        </div>
        {region && <RegionMap code={region.value} name={region.label} />}
      </search>
      {children}
    </ClearFiltersContext>
  );
}

// 조건을 모두 지운다. ItemFilters 안에서만 쓴다.
export function ClearFiltersButton() {
  const clear = useContext(ClearFiltersContext);
  return (
    <button type="button" onClick={clear} className={styles.button}>
      Clear all
    </button>
  );
}

// 불러오는 동안 검색창과 고르는 칸이 들어갈 자리를 보여준다.
export function ItemFiltersSkeleton({ hasDates }: { hasDates: boolean }) {
  // 두 목록 모두 고르는 칸이 셋이고, 축제에는 기간 칸과 날짜를 고르는 버튼이 더 있다.
  const fieldCount = hasDates ? 4 : 3;
  return (
    <div className={styles.filters} aria-hidden="true">
      <div className={styles.skeleton} />
      <div className={styles.fields}>
        {Array.from({ length: fieldCount }, (_, index) => (
          <div key={index} className={styles.skeleton} />
        ))}
      </div>
      {hasDates && <div className={styles.buttonSkeleton} />}
    </div>
  );
}

// 아직 적용하지 않은 입력값. 뒤로 가기처럼 주소의 값이 바뀌면 그 값으로 바꾼다.
function useDraft(applied = '') {
  const [draft, setDraft] = useState(applied);
  const [previous, setPrevious] = useState(applied);
  if (applied !== previous) {
    setPrevious(applied);
    setDraft(applied);
  }
  return [draft, setDraft] as const;
}

// 날짜를 넣은 주소로 옮겨 오면 날짜 칸을 연다. 날짜를 지우는 동안에는 닫지 않는다.
function useDatesOpen(hasAppliedDates: boolean) {
  const [isOpen, setIsOpen] = useState(hasAppliedDates);
  const [previous, setPrevious] = useState(hasAppliedDates);
  if (hasAppliedDates !== previous) {
    setPrevious(hasAppliedDates);
    if (hasAppliedDates) setIsOpen(true);
  }
  return [isOpen, setIsOpen] as const;
}
