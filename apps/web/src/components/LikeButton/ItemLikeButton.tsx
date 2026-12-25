'use client';

import { graphql } from '@/gql';
import { graphqlClient } from '@/lib/graphql';
import type { Likes } from '@/providers/LikesProvider';
import { LikeButton, type LikeButtonProps } from './LikeButton';

const SetItemLikeMutation = graphql(`
  mutation SetItemLike($itemId: Int!, $liked: Boolean!) {
    setItemLike(itemId: $itemId, liked: $liked) {
      isLiked
      likeCount
    }
  }
`);

type ItemLikeButtonProps = Pick<LikeButtonProps, 'variant' | 'name'> &
  Likes & { itemId: number };

// 목록 카드와 상세 페이지가 함께 쓰는, 축제와 관광지의 좋아요 버튼
export function ItemLikeButton({
  itemId,
  isLiked,
  likeCount,
  ...props
}: ItemLikeButtonProps) {
  async function save(liked: boolean): Promise<Likes> {
    const data = await graphqlClient.request(SetItemLikeMutation, {
      itemId,
      liked,
    });
    return data.setItemLike;
  }

  return (
    <LikeButton
      {...props}
      likeKey={`item-${itemId}`}
      initial={{ isLiked, likeCount }}
      save={save}
      target="place"
    />
  );
}
