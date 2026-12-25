import { ItemList } from '@/components/ItemList';
import { graphql } from '@/gql';
import type { AttractionSort } from '@/gql/graphql';
import { graphqlClient } from '@/lib/graphql';
import type { ListFilters } from '@/lib/list-filters';
import { loginCookieHeader } from '@/lib/login-cookie';
import { pageLayout, pageTitle } from '@/styles/common.css';

const AttractionsQuery = graphql(`
  query Attractions(
    $page: Int!
    $search: String
    $region: String
    $category: String
    $sort: AttractionSort
  ) {
    attractions(
      page: $page
      search: $search
      region: $region
      category: $category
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

const SORT_FIELD = {
  name: 'sort',
  label: 'Sort by',
  defaultLabel: 'Recently updated',
  options: [{ value: 'NAME', label: 'Name (A–Z)' }] satisfies {
    value: AttractionSort;
    label: string;
  }[],
} as const;

async function loadAttractions(
  page: number,
  { q, region, category, sort }: ListFilters,
) {
  const data = await graphqlClient.request(
    AttractionsQuery,
    {
      page,
      search: q,
      region,
      category,
      // 위에 적은 값만 조건에 담긴다.
      sort: sort as AttractionSort | undefined,
    },
    await loginCookieHeader(),
  );
  return data.attractions;
}

export function Attractions({
  searchParams,
}: Pick<PageProps<'/attractions'>, 'searchParams'>) {
  return (
    <div className={pageLayout}>
      <h1 className={pageTitle}>Attractions</h1>
      <ItemList
        basePath="/attractions"
        itemName="attraction"
        searchParams={searchParams}
        selectFields={({ regions, categories }) => [
          {
            name: 'region',
            label: 'Region',
            defaultLabel: 'All regions',
            options: regions,
          },
          {
            name: 'category',
            label: 'Category',
            defaultLabel: 'All categories',
            options: categories,
          },
          SORT_FIELD,
        ]}
        loadPage={loadAttractions}
      />
    </div>
  );
}
