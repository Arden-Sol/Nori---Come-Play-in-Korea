import { graphql } from '@/gql';
import type { NearbyPlaceType } from '@/gql/graphql';
import { graphqlClient } from '@/lib/graphql';

const NearbyPlacesQuery = graphql(`
  query NearbyPlaces($itemId: Int!, $type: NearbyPlaceType) {
    nearbyPlaces(itemId: $itemId, type: $type) {
      types
      places {
        id
        type
        name
        nameKo
        imageUrl
        distance
        latitude
        longitude
      }
    }
  }
`);

export async function findNearbyPlaces(itemId: number, type?: NearbyPlaceType) {
  const { nearbyPlaces } = await graphqlClient.request(NearbyPlacesQuery, {
    itemId,
    type,
  });
  return nearbyPlaces;
}
