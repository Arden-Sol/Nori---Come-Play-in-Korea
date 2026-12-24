import { GraphQLClient } from 'graphql-request';

const endpoint =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ?? 'http://localhost:4000/api/graphql';

// 브라우저에서 보내는 요청에 로그인 쿠키가 함께 가게 한다.
export const graphqlClient = new GraphQLClient(endpoint, {
  credentials: 'include',
});
