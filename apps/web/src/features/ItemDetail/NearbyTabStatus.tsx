'use client';

import { useLinkStatus } from 'next/link';
import { visuallyHidden } from '@/styles/common.css';

// 탭을 누르고 새 목록을 기다리는 동안에만 있다. 이것이 있으면 카드가 회색 틀로 바뀐다.
export function NearbyTabStatus() {
  const { pending } = useLinkStatus();
  return pending ? (
    <span data-pending className={visuallyHidden}>
      {' '}
      (loading)
    </span>
  ) : null;
}
