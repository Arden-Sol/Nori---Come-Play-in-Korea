import type { ReactNode } from 'react';
import { subText } from '@/styles/common.css';
import type { Comment } from './comment-api';
import * as styles from './Comments.css';
import { text } from './ItemDetail.css';

const MAX_RATING = 5;

// 보는 사람의 시간대로 적는다. 브라우저에서만 그리므로 서버와 달라질 일이 없다.
const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

type CommentCardProps = {
  comment: Comment;
  // 날짜 아래에 두는 좋아요. 자신의 댓글이면 수만 있다.
  likes: ReactNode;
};

export function CommentCard({ comment, likes }: CommentCardProps) {
  const { authorName, rating, content, createdAt, isEdited } = comment;
  return (
    <article className={styles.comment}>
      <p className={styles.author}>{authorName}</p>
      <p className={subText}>
        <span aria-hidden="true" className={styles.stars}>
          {'★'.repeat(rating)}
          {'☆'.repeat(MAX_RATING - rating)}
        </span>{' '}
        {rating} out of {MAX_RATING}
      </p>
      <p className={text}>{content}</p>
      <p className={subText}>
        <time dateTime={createdAt}>
          {dateFormatter.format(new Date(createdAt))}
        </time>
        {isEdited && ' · Edited'}
      </p>
      {likes}
    </article>
  );
}
