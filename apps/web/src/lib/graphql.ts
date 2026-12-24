import { ClientError, GraphQLClient } from 'graphql-request';

const endpoint =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ?? 'http://localhost:4000/api/graphql';

// 브라우저에서 보내는 요청에 로그인 쿠키가 함께 가게 한다.
export const graphqlClient = new GraphQLClient(endpoint, {
  credentials: 'include',
});

// API가 돌려준 에러의 코드. API에 연결하지 못했으면 undefined
export function errorCode(error: unknown): string | undefined {
  if (!(error instanceof ClientError)) return undefined;
  const code = error.response.errors?.[0]?.extensions?.code;
  return typeof code === 'string' ? code : undefined;
}
