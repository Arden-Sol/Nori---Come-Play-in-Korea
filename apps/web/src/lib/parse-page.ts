// GraphQL의 Int가 담을 수 있는 가장 큰 수
const MAX_PAGE = 2_147_483_647;

// 주소의 page 값을 읽는다. 1 이상의 정수가 아니면 첫 페이지로 본다.
export function parsePage(value: string | string[] | undefined): number {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return 1;
  return Math.min(Math.max(Number(value), 1), MAX_PAGE);
}
