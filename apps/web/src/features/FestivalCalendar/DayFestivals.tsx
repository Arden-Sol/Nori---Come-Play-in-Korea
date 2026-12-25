import Link from 'next/link';
import { Suspense } from 'react';
import { ItemGrid, ItemGridSkeleton } from '@/components/ItemGrid';
import { formatFullDate } from '@/lib/calendar';
import { listHref } from '@/lib/list-filters';
import { noticeLink, sectionTitle } from '@/styles/common.css';
import { DayErrorBoundary } from './DayError';
import * as styles from './DayFestivals.css';
import { findDayFestivals, MAX_DAY_FESTIVALS } from './find-day-festivals';
import { DAY_FESTIVALS_ID } from './scroll-to-day';

type DayFestivalsProps = {
  day: string | undefined;
  // 달력에서 센 그날의 축제 수. 불러오는 중의 틀을 몇 개 놓을지 정하는 데만 쓴다.
  expectedCount: number;
};

export function DayFestivals({ day, expectedCount }: DayFestivalsProps) {
  if (!day) {
    return (
      <section id={DAY_FESTIVALS_ID} className={styles.section}>
        <p>Choose a date to see the festivals on that day.</p>
      </section>
    );
  }
  return (
    <section
      id={DAY_FESTIVALS_ID}
      aria-labelledby="day-title"
      className={styles.section}
    >
      <h2 id="day-title" className={sectionTitle}>
        {formatFullDate(day)}
      </h2>
      {/* key가 바뀌어야 날짜를 바꿀 때 불러오는 중의 틀이 보이고, 앞의 에러가 지워진다. */}
      <DayErrorBoundary key={day}>
        <Suspense
          fallback={
            <>
              <div className={styles.summary} aria-hidden="true" />
              <ItemGridSkeleton
                count={Math.min(expectedCount, MAX_DAY_FESTIVALS)}
              />
            </>
          }
        >
          <DayItems day={day} />
        </Suspense>
      </DayErrorBoundary>
    </section>
  );
}

async function DayItems({ day }: { day: string }) {
  const { items, totalCount } = await findDayFestivals(day);

  if (totalCount === 0) {
    return (
      <output>No festivals are on this day. Please choose another date.</output>
    );
  }

  return (
    <>
      <div className={styles.summary}>
        <output>{countText(items.length, totalCount)}</output>
        <Link
          href={listHref('/festivals', { from: day, to: day })}
          className={noticeLink}
        >
          See more in the list
        </Link>
      </div>
      <ItemGrid items={items} />
    </>
  );
}

function countText(shownCount: number, totalCount: number): string {
  if (totalCount === 1) return '1 festival';
  const total = totalCount.toLocaleString('en-US');
  return shownCount < totalCount
    ? `Showing ${shownCount} of ${total} festivals`
    : `${total} festivals`;
}
