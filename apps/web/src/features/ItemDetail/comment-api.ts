import { graphql, useFragment as readFragment } from '@/gql';
import type { CommentFieldsFragment } from '@/gql/graphql';
import { graphqlClient } from '@/lib/graphql';
import type { Likes } from '@/providers/LikesProvider';

// 모두 브라우저에서 부른다. 누구의 댓글인지는 API가 로그인 쿠키로 정한다.

const CommentFields = graphql(`
  fragment CommentFields on Comment {
    id
    authorName
    rating
    content
    createdAt
    isEdited
    likeCount
    isLiked
  }
`);

const CommentSectionQuery = graphql(`
  query CommentSection($itemId: Int!) {
    myComment(itemId: $itemId) {
      ...CommentFields
    }
    comments(itemId: $itemId) {
      comments {
        ...CommentFields
      }
      nextCursor
    }
  }
`);

const MoreCommentsQuery = graphql(`
  query MoreComments($itemId: Int!, $after: String!) {
    comments(itemId: $itemId, after: $after) {
      comments {
        ...CommentFields
      }
      nextCursor
    }
  }
`);

const CreateCommentMutation = graphql(`
  mutation CreateComment($itemId: Int!, $rating: Int!, $content: String!) {
    createComment(itemId: $itemId, rating: $rating, content: $content) {
      ...CommentFields
    }
  }
`);

const UpdateCommentMutation = graphql(`
  mutation UpdateComment($id: Int!, $rating: Int!, $content: String!) {
    updateComment(id: $id, rating: $rating, content: $content) {
      ...CommentFields
    }
  }
`);

const DeleteCommentMutation = graphql(`
  mutation DeleteComment($id: Int!) {
    deleteComment(id: $id)
  }
`);

const SetCommentLikeMutation = graphql(`
  mutation SetCommentLike($commentId: Int!, $liked: Boolean!) {
    setCommentLike(commentId: $commentId, liked: $liked) {
      isLiked
      likeCount
    }
  }
`);

export type Comment = CommentFieldsFragment;

export type CommentPage = { comments: Comment[]; nextCursor: string | null };

export type CommentValues = { rating: number; content: string };

export async function findCommentSection(itemId: number) {
  const data = await graphqlClient.request(CommentSectionQuery, { itemId });
  const page: CommentPage = {
    comments: [...readFragment(CommentFields, data.comments.comments)],
    nextCursor: data.comments.nextCursor,
  };
  return { mine: readFragment(CommentFields, data.myComment) ?? null, page };
}

export async function findMoreComments(
  itemId: number,
  after: string,
): Promise<CommentPage> {
  const { comments } = await graphqlClient.request(MoreCommentsQuery, {
    itemId,
    after,
  });
  return {
    comments: [...readFragment(CommentFields, comments.comments)],
    nextCursor: comments.nextCursor,
  };
}

export async function createComment(
  itemId: number,
  values: CommentValues,
): Promise<Comment> {
  const data = await graphqlClient.request(CreateCommentMutation, {
    itemId,
    ...values,
  });
  return readFragment(CommentFields, data.createComment);
}

export async function updateComment(
  id: number,
  values: CommentValues,
): Promise<Comment> {
  const data = await graphqlClient.request(UpdateCommentMutation, {
    id,
    ...values,
  });
  return readFragment(CommentFields, data.updateComment);
}

export async function deleteComment(id: number): Promise<void> {
  await graphqlClient.request(DeleteCommentMutation, { id });
}

export async function setCommentLike(
  commentId: number,
  liked: boolean,
): Promise<Likes> {
  const data = await graphqlClient.request(SetCommentLikeMutation, {
    commentId,
    liked,
  });
  return data.setCommentLike;
}
