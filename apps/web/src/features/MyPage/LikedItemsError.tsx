'use client';

import { catchError, type ErrorInfo } from 'next/error';
import { notice, primaryButton } from '@/styles/common.css';

function LikedItemsErrorMessage(_props: object, { retry }: ErrorInfo) {
  return (
    <div role="alert" className={notice}>
      <p>We couldn’t load your likes. Please try again in a moment.</p>
      <button type="button" onClick={() => retry()} className={primaryButton}>
        Try again
      </button>
    </div>
  );
}

// 좋아요를 누른 아이템만 불러오지 못했을 때 이름은 그대로 고칠 수 있게 한다.
export const LikedItemsErrorBoundary = catchError(LikedItemsErrorMessage);
