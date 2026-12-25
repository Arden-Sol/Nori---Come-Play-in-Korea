import { cache } from 'react';
import { graphql } from '@/gql';
import { graphqlClient } from '@/lib/graphql';
import { loginCookieHeader } from '@/lib/login-cookie';

export const HOME_ITEM_COUNT = 8;

const HomeQuery = graphql(`
  query Home($pageSize: Int!) {
    festivals(pageSize: $pageSize) {
      items {
        ...ItemCard
      }
    }
    attractions(pageSize: $pageSize) {
      items {
        ...ItemCard
      }
    }
  }
`);

// cache로 감싸 축제와 관광지 구역이 API를 한 번만 부르게 한다.
export const findHomeItems = cache(async () =>
  graphqlClient.request(
    HomeQuery,
    { pageSize: HOME_ITEM_COUNT },
    await loginCookieHeader(),
  ),
);
