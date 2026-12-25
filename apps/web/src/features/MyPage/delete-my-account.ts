import { graphql } from '@/gql';
import { graphqlClient } from '@/lib/graphql';

const DeleteMyAccountMutation = graphql(`
  mutation DeleteMyAccount {
    deleteMyAccount
  }
`);

// 누구를 탈퇴시킬지는 API가 로그인 쿠키로 정한다.
export async function deleteMyAccount(): Promise<void> {
  await graphqlClient.request(DeleteMyAccountMutation);
}
