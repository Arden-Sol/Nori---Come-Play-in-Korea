import { io } from 'next/cache';
import Link from 'next/link';
import { Suspense } from 'react';
import { LinkStatus } from '@/components/LinkStatus';
import {
  adjacentMonths,
  calendarHref,
  formatMonth,
  formatShortDate,
  readCalendarView,
} from '@/lib/calendar';
import { koreanDate } from '@/lib/period';
import {
  linkButton,
  pageHeader,
  pageLayout,
  pageTitle,
  sectionTitle,
  subText,
  visuallyHidden,
} from '@/styles/common.css';
import { CalendarErrorBoundary } from './CalendarError';
import { DayFestivals } from './DayFestivals';
import * as styles from './FestivalCalendar.css';
import { findCalendar } from './find-calendar';
import { MonthGrid } from './MonthGrid';

type FestivalCalendarProps = Pick<
  PageProps<'/festivals/calendar'>,
  'searchParams'
>;

export function FestivalCalendar({ searchParams }: FestivalCalendarProps) {
  return (
    <div className={pageLayout}>
      <div className={pageHeader}>
        <h1 className={pageTitle}>Festival calendar</h1>
        <Link href="/festivals" className={linkButton}>
          View as list
        </Link>
      </div>
      <CalendarErrorBoundary>
        <Suspense fallback={<CalendarSkeleton />}>
          <CalendarContent searchParams={searchParams} />
        </Suspense>
      </CalendarErrorBoundary>
    </div>
  );
}

async function CalendarContent({ searchParams }: FestivalCalendarProps) {
  const params = await searchParams;
  // 미리 만들어 둔 화면에 오늘이 굳지 않게 요청마다 새로 구한다.
  await io();
  const today = koreanDate();
  const { month, day } = readCalendarView(params, today);
  const { ongoingCount, days } = await findCalendar(month);
  const { previous, next } = adjacentMonths(month, today);

  return (
    <>
      <div className={styles.today}>
        <p className={styles.todayDate}>
          Today in Korea · {formatShortDate(today)}
        </p>
        <p className={styles.todayCount}>{ongoingText(ongoingCount)}</p>
      </div>
      <section aria-labelledby="calendar-month" className={styles.calendar}>
        <div className={styles.monthNav}>
          <MonthLink month={previous} label="Previous" />
          <h2
            id="calendar-month"
            aria-live="polite"
            className={`${sectionTitle} ${styles.monthName}`}
          >
            {formatMonth(month)}
          </h2>
          <MonthLink month={next} label="Next" />
        </div>
        <p className={subText}>
          {days.length > 0
            ? 'The number on each date is how many festivals are on. Darker dates have more.'
            : 'We don’t have any festivals to show for this month yet. Please check another month.'}
        </p>
        <MonthGrid
          // 달이 바뀌면 키보드로 옮겨 다니던 자리를 처음으로 돌린다.
          key={month}
          month={month}
          today={today}
          selectedDay={day}
          days={days}
        />
      </section>
      <DayFestivals
        day={day}
        expectedCount={days.find(({ date }) => date === day)?.count ?? 0}
      />
    </>
  );
}

type MonthLinkProps = {
  month: string | undefined;
  label: 'Previous' | 'Next';
};

// 볼 수 없는 달이면 자리만 남긴다.
function MonthLink({ month, label }: MonthLinkProps) {
  if (!month) return <span />;
  return (
    // 달을 여러 번 넘겨도 뒤로 가면 앞의 화면으로 돌아가게 주소를 바꿔 넣는다.
    <Link
      href={calendarHref({ month })}
      replace
      scroll={false}
      className={styles.monthLinks[label]}
    >
      {label}
      <span className={visuallyHidden}> month, {formatMonth(month)}</span>
      <LinkStatus />
    </Link>
  );
}

function ongoingText(count: number): string {
  if (count === 0) return 'No festivals are on today';
  return count === 1
    ? '1 festival is on today'
    : `${count.toLocaleString('en-US')} festivals are on today`;
}

// 불러오는 동안 달력이 들어갈 자리를 보여준다.
function CalendarSkeleton() {
  return (
    <>
      <output className={visuallyHidden}>Loading the calendar</output>
      <div className={styles.todaySkeleton} aria-hidden="true" />
      <div className={styles.calendarSkeleton} aria-hidden="true" />
    </>
  );
}
