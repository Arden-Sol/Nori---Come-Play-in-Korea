import { graphql } from '@/gql';
import { graphqlClient } from '@/lib/graphql';
import { loginCookieHeader } from '@/lib/login-cookie';

// 한 번에 받을 수 있는 가장 많은 수. 축제 목록의 한 페이지와 같다.
export const MAX_DAY_FESTIVALS = 24;

const DayFestivalsQuery = graphql(`
  query DayFestivals($day: String!, $pageSize: Int!) {
    festivals(from: $day, to: $day, pageSize: $pageSize) {
      items {
        ...ItemCard
      }
      totalCount
    }
  }
`);

export async function findDayFestivals(day: string) {
  const { festivals } = await graphqlClient.request(
    DayFestivalsQuery,
    { day, pageSize: MAX_DAY_FESTIVALS },
    await loginCookieHeader(),
  );
  return festivals;
}
