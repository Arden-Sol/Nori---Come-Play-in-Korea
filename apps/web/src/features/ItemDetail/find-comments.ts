import { graphql } from '@/gql';
import { graphqlClient } from '@/lib/graphql';

const CommentsQuery = graphql(`
  query Comments($itemId: Int!, $after: String) {
    comments(itemId: $itemId, after: $after) {
      comments {
        id
        authorName
        rating
        content
        createdAt
        isEdited
      }
      nextCursor
    }
  }
`);

// 브라우저에서 부른다. 로그인 쿠키가 있어야 자신의 댓글이 목록에서 빠진다.
export async function findComments(itemId: number, after?: string) {
  const { comments } = await graphqlClient.request(CommentsQuery, {
    itemId,
    after,
  });
  return comments;
}
