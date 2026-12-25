'use client';

import { useLinkStatus } from 'next/link';
import { visuallyHidden } from '@/styles/common.css';

// Link 안에 넣는다. 링크를 누르고 새 내용을 기다리는 동안에만 있다.
// 이것이 있으면 기다리는 내용을 회색 틀로 바꾼다. 모양은 쓰는 곳의 스타일에서 정한다.
export function LinkStatus() {
  const { pending } = useLinkStatus();
  return pending ? (
    <span data-pending className={visuallyHidden}>
      {' '}
      (loading)
    </span>
  ) : null;
}
