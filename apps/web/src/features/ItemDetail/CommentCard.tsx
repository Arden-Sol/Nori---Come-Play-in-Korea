import type { CommentsQuery } from '@/gql/graphql';
import { subText } from '@/styles/common.css';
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
  comment: CommentsQuery['comments']['comments'][number];
};

export function CommentCard({ comment }: CommentCardProps) {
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
    </article>
  );
}
