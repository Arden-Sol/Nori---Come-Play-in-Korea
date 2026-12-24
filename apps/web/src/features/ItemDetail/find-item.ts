import { ClientError } from 'graphql-request';
import { cache } from 'react';
import { graphql } from '@/gql';
import { graphqlClient } from '@/lib/graphql';

const ItemDetailQuery = graphql(`
  query ItemDetail($id: Int!) {
    item(id: $id) {
      id
      type
      name
      nameKo
      address
      latitude
      longitude
      region
      category
      imageUrl
      images
      startDate
      endDate
      description
      visitInfo {
        label
        text
      }
      homepageUrl
      averageRating
      commentCount
    }
  }
`);

// GraphQL의 Int가 담을 수 있는 가장 큰 수
const MAX_ID = 2_147_483_647;

// 아이템이 없으면 null을 돌려주고, 다른 에러는 그대로 던진다.
// cache로 감싸 제목과 본문이 한 요청에서 API를 한 번만 부르게 한다.
export const findItem = cache(async (id: string) => {
  if (!/^\d+$/.test(id) || Number(id) > MAX_ID) return null;

  try {
    const { item } = await graphqlClient.request(ItemDetailQuery, {
      id: Number(id),
    });
    return item;
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
});

function isNotFound(error: unknown): boolean {
  return (
    error instanceof ClientError &&
    error.response.errors?.[0]?.extensions?.code === 'NOT_FOUND'
  );
}
