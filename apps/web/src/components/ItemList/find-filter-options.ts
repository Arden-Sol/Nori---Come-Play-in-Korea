import { graphql } from '@/gql';
import { graphqlClient } from '@/lib/graphql';

const FilterOptionsQuery = graphql(`
  query FilterOptions {
    itemFilters {
      regions {
        value: code
        label: name
      }
      categories {
        value: code
        label: name
      }
    }
  }
`);

export async function findFilterOptions() {
  const { itemFilters } = await graphqlClient.request(FilterOptionsQuery);
  return itemFilters;
}
