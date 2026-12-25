'use client';

import { useState } from 'react';
import { type CommentPage, findMoreComments } from './comment-api';
import { CommentCard } from './CommentCard';
import { CommentLikeButton } from './CommentLikeButton';
import * as styles from './Comments.css';

type CommentListProps = {
  itemId: number;
  firstPage: CommentPage;
  // 좋아요를 누르다 로그인이 풀린 것을 알게 되면 부른다.
  onExpire: () => void;
};

export function CommentList({ itemId, firstPage, onExpire }: CommentListProps) {
  const [{ comments, nextCursor }, setPage] = useState(firstPage);
  const [status, setStatus] = useState<'loading' | 'error'>();

  if (comments.length === 0) return null;

  async function showMore(after: string) {
    if (status === 'loading') return;
    setStatus('loading');
    try {
      const next = await findMoreComments(itemId, after);
      setPage({ ...next, comments: [...comments, ...next.comments] });
      setStatus(undefined);
    } catch {
      setStatus('error');
    }
  }

  return (
    <>
      <ul className={styles.list}>
        {comments.map((comment) => (
          <li key={comment.id} className={styles.item}>
            <CommentCard
              comment={comment}
              likes={
                <CommentLikeButton comment={comment} onExpire={onExpire} />
              }
            />
          </li>
        ))}
      </ul>
      {status === 'error' && (
        <p role="alert" className={styles.error}>
          We couldn’t load more comments. Please try again.
        </p>
      )}
      {nextCursor && (
        <button
          type="button"
          className={styles.button}
          // disabled로 막으면 키보드로 누른 사람이 보던 위치를 잃는다.
          aria-disabled={status === 'loading'}
          onClick={() => showMore(nextCursor)}
        >
          {status === 'loading' ? 'Loading…' : 'Show more comments'}
        </button>
      )}
    </>
  );
}
