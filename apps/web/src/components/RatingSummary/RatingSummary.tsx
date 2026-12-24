import { visuallyHidden } from '@/styles/common.css';

type RatingSummaryProps = {
  averageRating: number;
  commentCount: number;
};

// '★ 4.3 · 12 comments'처럼 보여준다. 댓글이 있을 때만 쓴다.
export function RatingSummary({
  averageRating,
  commentCount,
}: RatingSummaryProps) {
  return (
    <>
      <span className={visuallyHidden}>Average rating</span>
      <span aria-hidden="true">★</span> {averageRating.toFixed(1)} ·{' '}
      {commentCount.toLocaleString('en-US')}{' '}
      {commentCount === 1 ? 'comment' : 'comments'}
    </>
  );
}
