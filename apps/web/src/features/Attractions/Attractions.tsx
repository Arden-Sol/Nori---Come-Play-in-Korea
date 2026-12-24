import { ItemList } from '@/components/ItemList';
import { graphql } from '@/gql';
import { graphqlClient } from '@/lib/graphql';
import { pageLayout, pageTitle } from '@/styles/common.css';

const AttractionsQuery = graphql(`
  query Attractions($page: Int!) {
    attractions(page: $page) {
      items {
        ...ItemCard
      }
      totalPages
    }
  }
`);

async function loadAttractions(page: number) {
  const data = await graphqlClient.request(AttractionsQuery, { page });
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
        searchParams={searchParams}
        loadPage={loadAttractions}
      />
    </div>
  );
}
