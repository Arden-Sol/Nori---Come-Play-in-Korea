import Link from 'next/link';
import { type ComponentProps, Suspense } from 'react';
import { ItemFilters, ItemFiltersSkeleton } from '@/components/ItemFilters';
import { ItemGrid, ItemGridSkeleton } from '@/components/ItemGrid';
import { Pagination } from '@/components/Pagination';
import {
  type ListFilters,
  listHref,
  readFilters,
  type SelectField,
} from '@/lib/list-filters';
import { parsePage } from '@/lib/parse-page';
import { notice, noticeLink } from '@/styles/common.css';
import { findFilterOptions } from './find-filter-options';

const PAGE_SIZE = 24;

type ItemPage = ComponentProps<typeof ItemGrid> & { totalPages: number };
type FilterOptions = Awaited<ReturnType<typeof findFilterOptions>>;

type ItemListProps = {
  basePath: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  selectFields: (options: FilterOptions) => SelectField[];
  hasDates?: boolean;
  loadPage: (page: number, filters: ListFilters) => Promise<ItemPage>;
};

// 축제와 관광지 목록이 함께 쓰는, 조건을 고르는 칸과 주소에 맞는 카드와 페이지 번호
export function ItemList(props: ItemListProps) {
  return (
    <Suspense
      fallback={
        <>
          {/* 두 목록 모두 고르는 칸이 셋이고, 축제에는 날짜 칸이 둘 더 있다. */}
          <ItemFiltersSkeleton fieldCount={props.hasDates ? 5 : 3} />
          <ItemGridSkeleton count={PAGE_SIZE} />
        </>
      }
    >
      <FilteredItems {...props} />
    </Suspense>
  );
}

async function FilteredItems({
  basePath,
  searchParams,
  selectFields,
  hasDates = false,
  loadPage,
}: ItemListProps) {
  const [params, options] = await Promise.all([
    searchParams,
    findFilterOptions(),
  ]);
  const page = parsePage(params.page);
  const selects = selectFields(options);
  const filters = readFilters(params, selects, hasDates);
  // key가 바뀌어야 조건이나 페이지를 바꿀 때도 불러오는 중의 틀이 보인다.
  return (
    <>
      <ItemFilters
        basePath={basePath}
        filters={filters}
        selects={selects}
        hasDates={hasDates}
      />
      <Suspense
        key={listHref(basePath, filters, page)}
        fallback={<ItemGridSkeleton count={PAGE_SIZE} />}
      >
        <PageItems
          basePath={basePath}
          loadPage={loadPage}
          filters={filters}
          page={page}
        />
      </Suspense>
    </>
  );
}

async function PageItems({
  basePath,
  loadPage,
  filters,
  page,
}: Pick<ItemListProps, 'basePath' | 'loadPage'> & {
  filters: ListFilters;
  page: number;
}) {
  const { items, totalPages } = await loadPage(page, filters);

  if (items.length === 0) {
    return (
      <div className={notice}>
        <p>There is nothing to show on this page.</p>
        {page > 1 && (
          <Link href={listHref(basePath, filters)} className={noticeLink}>
            Go to the first page
          </Link>
        )}
      </div>
    );
  }

  return (
    <>
      <ItemGrid items={items} />
      <Pagination
        page={page}
        totalPages={totalPages}
        hrefOf={(number) => listHref(basePath, filters, number)}
      />
    </>
  );
}
