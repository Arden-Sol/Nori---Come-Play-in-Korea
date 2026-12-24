'use client';

import { useEffect, useState } from 'react';
import type { CommentsQuery } from '@/gql/graphql';
import { useLogin } from '@/providers/LoginProvider';
import {
  notice,
  primaryButton,
  sectionTitle,
  visuallyHidden,
} from '@/styles/common.css';
import { CommentCard } from './CommentCard';
import * as styles from './Comments.css';
import { findComments } from './find-comments';
import { section } from './ItemDetail.css';

export function Comments({ itemId }: { itemId: number }) {
  const { user } = useLogin();
  const [attempt, setAttempt] = useState(0);
  return (
    <section className={section}>
      <h2 className={sectionTitle}>Comments</h2>
      {user === undefined ? (
        <CommentsSkeleton />
      ) : (
        // 로그인이 바뀌거나 다시 시도하면 처음부터 다시 불러온다.
        <CommentList
          key={`${itemId}-${user?.id}-${attempt}`}
          itemId={itemId}
          onRetry={() => setAttempt(attempt + 1)}
        />
      )}
    </section>
  );
}

type CommentPage = CommentsQuery['comments'];

type CommentListProps = { itemId: number; onRetry: () => void };

function CommentList({ itemId, onRetry }: CommentListProps) {
  // 불러오는 중이면 undefined, 불러오지 못했으면 null
  const [page, setPage] = useState<CommentPage | null>();
  const [moreStatus, setMoreStatus] = useState<'loading' | 'error'>();

  useEffect(() => {
    let isCurrent = true;
    findComments(itemId).then(
      (firstPage) => isCurrent && setPage(firstPage),
      () => isCurrent && setPage(null),
    );
    return () => {
      isCurrent = false;
    };
  }, [itemId]);

  if (page === undefined) return <CommentsSkeleton />;

  if (page === null) {
    return (
      <div role="alert" className={notice}>
        <p>We couldn’t load the comments. Please try again in a moment.</p>
        <button type="button" className={primaryButton} onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  const { comments, nextCursor } = page;
  if (comments.length === 0) return <p>No comments yet.</p>;

  async function showMore(after: string) {
    if (moreStatus === 'loading') return;
    setMoreStatus('loading');
    try {
      const next = await findComments(itemId, after);
      setPage({ ...next, comments: [...comments, ...next.comments] });
      setMoreStatus(undefined);
    } catch {
      setMoreStatus('error');
    }
  }

  return (
    <>
      <ul className={styles.list}>
        {comments.map((comment) => (
          <li key={comment.id} className={styles.item}>
            <CommentCard comment={comment} />
          </li>
        ))}
      </ul>
      {moreStatus === 'error' && (
        <p role="alert" className={styles.error}>
          We couldn’t load more comments. Please try again.
        </p>
      )}
      {nextCursor && (
        <button
          type="button"
          className={styles.moreButton}
          // disabled로 막으면 키보드로 누른 사람이 보던 위치를 잃는다.
          aria-disabled={moreStatus === 'loading'}
          onClick={() => showMore(nextCursor)}
        >
          {moreStatus === 'loading' ? 'Loading…' : 'Show more comments'}
        </button>
      )}
    </>
  );
}

function CommentsSkeleton() {
  return (
    <>
      <output className={visuallyHidden}>Loading comments</output>
      <div className={styles.skeleton} />
    </>
  );
}
