'use client';

import { catchError, type ErrorInfo } from 'next/error';
import { notice, primaryButton } from '@/styles/common.css';

function DayErrorMessage(_props: object, { retry }: ErrorInfo) {
  return (
    <div role="alert" className={notice}>
      <p>
        We couldn’t load the festivals on this date. Please try again in a
        moment.
      </p>
      <button type="button" onClick={() => retry()} className={primaryButton}>
        Try again
      </button>
    </div>
  );
}

// 그날의 축제만 불러오지 못했을 때 달력은 그대로 두고 이 안에만 안내를 보여준다.
export const DayErrorBoundary = catchError(DayErrorMessage);
