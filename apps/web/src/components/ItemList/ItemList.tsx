import Link from 'next/link';
import { type ComponentProps, Suspense } from 'react';
import { ItemGrid, ItemGridSkeleton } from '@/components/ItemGrid';
import { Pagination } from '@/components/Pagination';
import { parsePage } from '@/lib/parse-page';
import { notice, noticeLink } from '@/styles/common.css';

const PAGE_SIZE = 24;

type ItemPage = ComponentProps<typeof ItemGrid> & { totalPages: number };

type ItemListProps = {
  basePath: string;
  searchParams: Promise<{ page?: string | string[] }>;
  loadPage: (page: number) => Promise<ItemPage>;
};

// 축제와 관광지 목록이 함께 쓰는, 주소의 페이지 번호에 맞는 카드와 페이지 번호
export function ItemList(props: ItemListProps) {
  return (
    <Suspense fallback={<ItemGridSkeleton count={PAGE_SIZE} />}>
      <CurrentPage {...props} />
    </Suspense>
  );
}

async function CurrentPage({ searchParams, ...props }: ItemListProps) {
  const page = parsePage((await searchParams).page);
  // key가 바뀌어야 페이지를 넘길 때도 불러오는 중의 틀이 보인다.
  return (
    <Suspense key={page} fallback={<ItemGridSkeleton count={PAGE_SIZE} />}>
      <PageItems {...props} page={page} />
    </Suspense>
  );
}

async function PageItems({
  basePath,
  loadPage,
  page,
}: Omit<ItemListProps, 'searchParams'> & { page: number }) {
  const { items, totalPages } = await loadPage(page);

  if (items.length === 0) {
    return (
      <div className={notice}>
        <p>There is nothing to show on this page.</p>
        {page > 1 && (
          <Link href={basePath} className={noticeLink}>
            Go to the first page
          </Link>
        )}
      </div>
    );
  }

  return (
    <>
      <ItemGrid items={items} />
      <Pagination basePath={basePath} page={page} totalPages={totalPages} />
    </>
  );
}
