import { graphql } from '@/gql';
import type { ItemType } from '@/gql/graphql';
import { errorCode, graphqlClient } from '@/lib/graphql';
import { loginCookieHeader } from '@/lib/login-cookie';

const LikedItemsQuery = graphql(`
  query LikedItems($type: ItemType!, $page: Int!) {
    likedItems(type: $type, page: $page) {
      items {
        ...ItemCard
      }
      totalPages
      totalCount
    }
  }
`);

// 로그인하지 않았으면 null을 돌려주고, 다른 에러는 그대로 던진다.
export async function findLikedItems(type: ItemType, page: number) {
  const headers = await loginCookieHeader();
  try {
    const { likedItems } = await graphqlClient.request(
      LikedItemsQuery,
      { type, page },
      headers,
    );
    return likedItems;
  } catch (error) {
    if (errorCode(error) === 'UNAUTHENTICATED') return null;
    throw error;
  }
}
