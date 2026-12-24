'use client';

import { catchError, type ErrorInfo } from 'next/error';
import { notice, primaryButton } from '@/styles/common.css';

function NearbyErrorMessage(_props: object, { retry }: ErrorInfo) {
  return (
    <div role="alert" className={notice}>
      <p>We couldn’t load nearby places. Please try again in a moment.</p>
      <button type="button" onClick={() => retry()} className={primaryButton}>
        Try again
      </button>
    </div>
  );
}

// 근처 장소만 불러오지 못했을 때 상세 정보는 그대로 두고 이 안에만 안내를 보여준다.
export const NearbyErrorBoundary = catchError(NearbyErrorMessage);
