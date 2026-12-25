'use client';

import Link from 'next/link';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import type { FestivalCalendarQuery } from '@/gql/graphql';
import { calendarHref, formatFullDate, weeksOf } from '@/lib/calendar';
import * as styles from './MonthGrid.css';
import { scrollToDay } from './scroll-to-day';

const WEEKDAYS = [
  ['Sun', 'Sunday'],
  ['Mon', 'Monday'],
  ['Tue', 'Tuesday'],
  ['Wed', 'Wednesday'],
  ['Thu', 'Thursday'],
  ['Fri', 'Friday'],
  ['Sat', 'Saturday'],
] as const;

type MonthGridProps = {
  month: string;
  today: string;
  selectedDay: string | undefined;
  // 축제가 열리는 날짜만 날짜순으로 있다.
  days: FestivalCalendarQuery['festivalCalendar']['days'];
};

// 축제가 있는 날짜만 누를 수 있다. Tab 키로는 한 번에 지나가고, 날짜 사이는 화살표 키로 옮겨 다닌다.
export function MonthGrid({ month, today, selectedDay, days }: MonthGridProps) {
  const grid = useRef<HTMLTableElement>(null);
  const [focusedDate, setFocusedDate] = useState<string>();
  const isDayPressed = useRef(false);

  // 누른 날짜의 자리가 화면에 생긴 뒤에 옮긴다. 처음 열거나 뒤로 왔을 때는 옮기지 않는다.
  useEffect(() => {
    if (!isDayPressed.current) return;
    isDayPressed.current = false;
    scrollToDay();
  }, [selectedDay]);

  const counts = new Map(days.map(({ date, count }) => [date, count]));
  const maxCount = Math.max(...counts.values());
  // Tab 키를 누르면 가는 날짜
  const tabStop = [focusedDate, selectedDay, days[0]?.date].find(
    (date) => date && counts.has(date),
  );

  function pressDay(date: string) {
    // 이미 고른 날짜를 다시 누르면 바뀌는 것이 없어 바로 옮긴다.
    if (date === selectedDay) scrollToDay();
    else isDayPressed.current = true;
  }

  function moveFocus(event: KeyboardEvent) {
    const { key, altKey, ctrlKey, metaKey, shiftKey } = event;
    // 뒤로 가기 같은 브라우저의 단축키는 그대로 둔다.
    if (altKey || ctrlKey || metaKey || shiftKey) return;
    const target = findNextDate(
      days.map(({ date }) => date),
      tabStop,
      key,
    );
    if (target === undefined) return;
    event.preventDefault();
    grid.current
      ?.querySelector<HTMLElement>(`[data-date="${target}"]`)
      ?.focus();
  }

  return (
    <table
      ref={grid}
      // 화살표 키로 옮겨 다니는 표는 role을 grid로 해야 화면을 읽어주는 프로그램이 키를 넘겨준다.
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role
      role="grid"
      aria-labelledby="calendar-month"
      onKeyDown={moveFocus}
      className={styles.grid}
    >
      <thead>
        <tr>
          {WEEKDAYS.map(([short, full]) => (
            <th key={short} scope="col" abbr={full} className={styles.weekday}>
              {short}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeksOf(month).map((week, index) => (
          <tr key={index}>
            {week.map((date, weekday) => {
              // 그 달이 아닌 빈칸이라 읽을 것이 없다.
              // oxlint-disable-next-line jsx-a11y/control-has-associated-label
              if (!date) return <td key={weekday} />;
              const count = counts.get(date);
              const isToday = date === today;
              const label = (
                <span className={styles.date}>
                  <span className={isToday ? styles.todayNumber : undefined}>
                    {Number(date.slice(-2))}
                  </span>
                  {isToday && <span className={styles.today}>Today</span>}
                </span>
              );
              if (!count) {
                return (
                  <td key={weekday}>
                    <div className={styles.emptyDay}>{label}</div>
                  </td>
                );
              }
              const unit = count === 1 ? 'festival' : 'festivals';
              return (
                <td key={weekday}>
                  <Link
                    href={calendarHref({ month, day: date })}
                    // 날짜를 여러 번 눌러도 뒤로 가면 앞의 화면으로 돌아가게 주소를 바꿔 넣는다.
                    replace
                    scroll={false}
                    onNavigate={() => pressDay(date)}
                    data-date={date}
                    tabIndex={date === tabStop ? 0 : -1}
                    onFocus={() => setFocusedDate(date)}
                    aria-current={date === selectedDay ? 'true' : undefined}
                    aria-label={`${isToday ? 'Today, ' : ''}${formatFullDate(date)}, ${count} ${unit}`}
                    className={styles.days[shadeOf(count, maxCount)]}
                  >
                    {label}
                    <span className={styles.count}>
                      {count}
                      <span className={styles.unit}> {unit}</span>
                    </span>
                  </Link>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// 그 달에서 축제가 가장 많은 날을 기준으로 셋으로 나눈다.
function shadeOf(count: number, maxCount: number): keyof typeof styles.days {
  if (count * 3 > maxCount * 2) return 'many';
  return count * 3 > maxCount ? 'some' : 'few';
}

// 화살표 키로 갈 날짜. 축제가 없는 날짜는 건너뛰고, 갈 곳이 없으면 그대로 있는다.
// 화살표 키가 아니면 undefined
function findNextDate(
  dates: string[],
  current: string | undefined,
  key: string,
): string | undefined {
  if (!current) return undefined;
  const isSameWeekday = (date: string) =>
    (Number(date.slice(-2)) - Number(current.slice(-2))) % 7 === 0;
  switch (key) {
    case 'ArrowLeft':
      return dates.findLast((date) => date < current) ?? current;
    case 'ArrowRight':
      return dates.find((date) => date > current) ?? current;
    case 'ArrowUp':
      return (
        dates.findLast((date) => date < current && isSameWeekday(date)) ??
        current
      );
    case 'ArrowDown':
      return (
        dates.find((date) => date > current && isSameWeekday(date)) ?? current
      );
    default:
      return undefined;
  }
}
