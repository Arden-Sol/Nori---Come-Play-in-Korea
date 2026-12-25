import { cache } from 'react';
import { graphql } from '@/gql';
import { errorCode, graphqlClient } from '@/lib/graphql';
import { loginCookieHeader } from '@/lib/login-cookie';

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
      status
      description
      visitInfo {
        label
        text
      }
      homepageUrl
      averageRating
      commentCount
      likeCount
      isLiked
    }
  }
`);

// GraphQL의 Int가 담을 수 있는 가장 큰 수
const MAX_ID = 2_147_483_647;

// 아이템이 없으면 null을 돌려주고, 다른 에러는 그대로 던진다.
// cache로 감싸 제목과 본문이 한 요청에서 API를 한 번만 부르게 한다.
export const findItem = cache(async (id: string) => {
  if (!/^\d+$/.test(id) || Number(id) > MAX_ID) return null;

  const headers = await loginCookieHeader();
  try {
    const { item } = await graphqlClient.request(
      ItemDetailQuery,
      { id: Number(id) },
      headers,
    );
    return item;
  } catch (error) {
    if (errorCode(error) === 'NOT_FOUND') return null;
    throw error;
  }
});
