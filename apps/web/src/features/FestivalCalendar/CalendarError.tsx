'use client';

import { catchError, type ErrorInfo } from 'next/error';
import { notice, primaryButton } from '@/styles/common.css';

function CalendarErrorMessage(_props: object, { retry }: ErrorInfo) {
  return (
    <div role="alert" className={notice}>
      <p>We couldn’t load the calendar. Please try again in a moment.</p>
      <button type="button" onClick={() => retry()} className={primaryButton}>
        Try again
      </button>
    </div>
  );
}

// 축제의 수를 불러오지 못하면 달력 대신 안내를 보여준다.
export const CalendarErrorBoundary = catchError(CalendarErrorMessage);
