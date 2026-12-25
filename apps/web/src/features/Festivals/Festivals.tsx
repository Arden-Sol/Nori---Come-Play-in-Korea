import Link from 'next/link';
import { ItemList } from '@/components/ItemList';
import { graphql } from '@/gql';
import type { FestivalSort, FestivalStatus } from '@/gql/graphql';
import { graphqlClient } from '@/lib/graphql';
import type { ListFilters } from '@/lib/list-filters';
import { loginCookieHeader } from '@/lib/login-cookie';
import { periodDates } from '@/lib/period';
import {
  linkButton,
  pageHeader,
  pageLayout,
  pageTitle,
} from '@/styles/common.css';

const FestivalsQuery = graphql(`
  query Festivals(
    $page: Int!
    $search: String
    $region: String
    $status: FestivalStatus
    $from: String
    $to: String
    $sort: FestivalSort
  ) {
    festivals(
      page: $page
      search: $search
      region: $region
      status: $status
      from: $from
      to: $to
      sort: $sort
    ) {
      items {
        ...ItemCard
      }
      totalPages
      totalCount
    }
  }
`);

const STATUS_FIELD = {
  name: 'status',
  label: 'Status',
  // 진행 중과 예정을 함께 보여준다. 휴대폰의 좁은 칸에서 잘리지 않게 짧게 쓴다.
  defaultLabel: 'Not ended',
  options: [
    { value: 'ONGOING', label: 'Ongoing' },
    { value: 'UPCOMING', label: 'Upcoming' },
    { value: 'ENDED', label: 'Ended' },
  ] satisfies { value: FestivalStatus; label: string }[],
} as const;

const SORT_FIELD = {
  name: 'sort',
  label: 'Sort by',
  defaultLabel: 'Ongoing first',
  endedLabel: 'Recently ended',
  options: [
    { value: 'END_DATE', label: 'End date' },
    { value: 'NAME', label: 'Name (A–Z)' },
  ] satisfies { value: FestivalSort; label: string }[],
} as const;

async function loadFestivals(
  page: number,
  { q, region, status, period, from, to, sort }: ListFilters,
) {
  const dates = period ? periodDates(period, status === 'ENDED') : { from, to };
  const data = await graphqlClient.request(
    FestivalsQuery,
    {
      page,
      search: q,
      region,
      // 위에 적은 값만 조건에 담긴다.
      status: status as FestivalStatus | undefined,
      ...dates,
      sort: sort as FestivalSort | undefined,
    },
    await loginCookieHeader(),
  );
  return data.festivals;
}

export function Festivals({
  searchParams,
}: Pick<PageProps<'/festivals'>, 'searchParams'>) {
  return (
    <div className={pageLayout}>
      <div className={pageHeader}>
        <h1 className={pageTitle}>Festivals</h1>
        <Link href="/festivals/calendar" className={linkButton}>
          View as calendar
        </Link>
      </div>
      <ItemList
        basePath="/festivals"
        itemName="festival"
        searchParams={searchParams}
        selectFields={({ regions }) => [
          {
            name: 'region',
            label: 'Region',
            defaultLabel: 'All regions',
            options: regions,
          },
          STATUS_FIELD,
          SORT_FIELD,
        ]}
        hasDates
        loadPage={loadFestivals}
      />
    </div>
  );
}
