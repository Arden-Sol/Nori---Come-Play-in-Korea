import { graphql } from '@/gql';
import { graphqlClient } from '@/lib/graphql';

const DeleteMyAccountMutation = graphql(`
  mutation DeleteMyAccount {
    deleteMyAccount
  }
`);

// 누구를 탈퇴시킬지는 API가 로그인 쿠키로 정한다. 탈퇴한 회원의 Google 계정 식별값을 돌려준다.
export async function deleteMyAccount(): Promise<string> {
  const data = await graphqlClient.request(DeleteMyAccountMutation);
  return data.deleteMyAccount;
}
