'use client';

import { useState } from 'react';
import { formatLikes } from '@/lib/format-likes';
import { subText } from '@/styles/common.css';
import type { Comment } from './comment-api';
import { CommentCard } from './CommentCard';
import * as styles from './Comments.css';
import { focusOnMount } from './focus-on-mount';

type MyCommentProps = {
  comment: Comment;
  onEdit: () => void;
  onDelete: () => Promise<void>;
};

export function MyComment({ comment, onEdit, onDelete }: MyCommentProps) {
  const [isAsking, setIsAsking] = useState(false);
  const [status, setStatus] = useState<'sending' | 'error'>();

  async function handleDelete() {
    if (status === 'sending') return;
    setStatus('sending');
    try {
      await onDelete();
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className={styles.mine}>
      <h3 className={styles.subtitle}>Your comment</h3>
      <CommentCard
        comment={comment}
        likes={<p className={subText}>{formatLikes(comment.likeCount)}</p>}
      />
      {isAsking && <p>Delete this comment? You can’t undo this.</p>}
      {status === 'error' && (
        <p role="alert" className={styles.error}>
          We couldn’t delete your comment. Please try again.
        </p>
      )}
      <div className={styles.buttons}>
        {isAsking ? (
          <>
            <button
              type="button"
              className={`${styles.button} ${styles.deleteButton}`}
              aria-disabled={status === 'sending'}
              onClick={handleDelete}
            >
              {status === 'sending' ? 'Deleting…' : 'Yes, delete'}
            </button>
            <button
              type="button"
              ref={focusOnMount}
              className={styles.button}
              onClick={() => {
                setIsAsking(false);
                setStatus(undefined);
              }}
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button type="button" className={styles.button} onClick={onEdit}>
              Edit
            </button>
            <button
              type="button"
              className={styles.button}
              onClick={() => setIsAsking(true)}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}
