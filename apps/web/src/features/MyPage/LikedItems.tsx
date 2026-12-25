import Link from 'next/link';
import { Suspense } from 'react';
import { ItemGrid, ItemGridSkeleton } from '@/components/ItemGrid';
import { Pagination } from '@/components/Pagination';
import type { ItemType } from '@/gql/graphql';
import { parsePage } from '@/lib/parse-page';
import {
  notice,
  noticeLink,
  sectionTitle,
  tab,
  tabs,
} from '@/styles/common.css';
import { findLikedItems } from './find-liked-items';
import { LikedItemsErrorBoundary } from './LikedItemsError';
import * as styles from './MyPage.css';
import { SignedOutItems } from './SignedOutItems';

const SKELETON_COUNT = 8;

type Tab = { type: ItemType; label: string; param?: string };

// 처음에는 앞의 것을 보여주고, 주소에 적지 않는다.
const FESTIVALS: Tab = { type: 'FESTIVAL', label: 'Festivals' };
const ATTRACTIONS: Tab = {
  type: 'ATTRACTION',
  label: 'Attractions',
  param: 'attractions',
};

type LikedItemsProps = Pick<PageProps<'/me'>, 'searchParams'>;

export function LikedItems({ searchParams }: LikedItemsProps) {
  return (
    <section className={styles.section}>
      <h2 className={sectionTitle}>Your likes</h2>
      <Suspense fallback={<ItemGridSkeleton count={SKELETON_COUNT} />}>
        <SelectedTab searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function SelectedTab({ searchParams }: LikedItemsProps) {
  const params = await searchParams;
  const selected = params.tab === ATTRACTIONS.param ? ATTRACTIONS : FESTIVALS;
  const page = parsePage(params.page);
  // key가 바뀌어야 탭이나 페이지를 바꿀 때 불러오는 중의 틀이 보이고, 앞의 에러가 지워진다.
  const key = tabHref(selected, page);

  return (
    <>
      <nav aria-label="Types of likes" className={tabs}>
        {[FESTIVALS, ATTRACTIONS].map((item) => (
          // 탭을 바꿔도 뒤로 가면 보던 페이지로 돌아가게 주소를 바꿔 넣는다.
          <Link
            key={item.type}
            href={tabHref(item)}
            replace
            scroll={false}
            aria-current={item === selected ? 'true' : undefined}
            className={tab}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <LikedItemsErrorBoundary key={key}>
        <Suspense fallback={<ItemGridSkeleton count={SKELETON_COUNT} />}>
          <LikedPage tab={selected} page={page} />
        </Suspense>
      </LikedItemsErrorBoundary>
    </>
  );
}

async function LikedPage({ tab: selected, page }: { tab: Tab; page: number }) {
  const liked = await findLikedItems(selected.type, page);

  if (!liked) {
    return (
      <SignedOutItems>
        <ItemGridSkeleton count={SKELETON_COUNT} />
      </SignedOutItems>
    );
  }

  if (liked.totalCount === 0) {
    return (
      <div className={notice}>
        <p>You haven’t liked any {selected.label.toLowerCase()} yet.</p>
        <p>Press the heart on the ones you like to find them here.</p>
        <Link href="/festivals" className={noticeLink}>
          See all festivals
        </Link>
        <Link href="/attractions" className={noticeLink}>
          See all attractions
        </Link>
      </div>
    );
  }

  if (liked.items.length === 0) {
    return (
      <div className={notice}>
        <p>There is nothing to show on this page.</p>
        <Link href={tabHref(selected)} className={noticeLink}>
          Go to the first page
        </Link>
      </div>
    );
  }

  return (
    <>
      <ItemGrid items={liked.items} />
      <Pagination
        page={page}
        totalPages={liked.totalPages}
        hrefOf={(number) => tabHref(selected, number)}
      />
    </>
  );
}

// 고른 탭과 페이지 번호를 담은 주소. 첫 탭과 첫 페이지는 적지 않는다.
function tabHref({ param }: Tab, page = 1): string {
  const params = new URLSearchParams();
  if (param) params.set('tab', param);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `/me?${query}` : '/me';
}
