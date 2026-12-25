import { graphql } from '@/gql';
import { graphqlClient } from '@/lib/graphql';
import type { LoginUser } from '@/providers/LoginProvider';

const UpdateMyNameMutation = graphql(`
  mutation UpdateMyName($name: String!) {
    updateMyName(name: $name) {
      id
      name
    }
  }
`);

// 누구의 이름인지는 API가 로그인 쿠키로 정한다.
export async function updateMyName(name: string): Promise<LoginUser> {
  const data = await graphqlClient.request(UpdateMyNameMutation, { name });
  return data.updateMyName;
}
