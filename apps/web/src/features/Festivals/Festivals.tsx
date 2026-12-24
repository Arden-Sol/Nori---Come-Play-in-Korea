import { ItemList } from '@/components/ItemList';
import { graphql } from '@/gql';
import { graphqlClient } from '@/lib/graphql';
import { pageLayout, pageTitle } from '@/styles/common.css';

const FestivalsQuery = graphql(`
  query Festivals($page: Int!) {
    festivals(page: $page) {
      items {
        ...ItemCard
      }
      totalPages
    }
  }
`);

async function loadFestivals(page: number) {
  const data = await graphqlClient.request(FestivalsQuery, { page });
  return data.festivals;
}

export function Festivals({
  searchParams,
}: Pick<PageProps<'/festivals'>, 'searchParams'>) {
  return (
    <div className={pageLayout}>
      <h1 className={pageTitle}>Festivals</h1>
      <ItemList
        basePath="/festivals"
        searchParams={searchParams}
        loadPage={loadFestivals}
      />
    </div>
  );
}
