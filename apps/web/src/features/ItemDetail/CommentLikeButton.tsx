import { LikeButton } from '@/components/LikeButton';
import { type Comment, setCommentLike } from './comment-api';

type CommentLikeButtonProps = { comment: Comment; onExpire: () => void };

// 다른 사람의 댓글에 누르는 좋아요 버튼
export function CommentLikeButton({
  comment,
  onExpire,
}: CommentLikeButtonProps) {
  const { id, authorName, isLiked, likeCount } = comment;
  return (
    <LikeButton
      likeKey={`comment-${id}`}
      initial={{ isLiked, likeCount }}
      save={(liked) => setCommentLike(id, liked)}
      target="comment"
      name={`${authorName}’s comment`}
      variant="count"
      onExpire={onExpire}
    />
  );
}
