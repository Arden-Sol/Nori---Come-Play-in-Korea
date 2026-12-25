'use client';

import { useEffect, useEffectEvent } from 'react';
import { useLogin } from '@/providers/LoginProvider';
import { noticeLink } from '@/styles/common.css';
import * as styles from './Home.css';

const GOOGLE_CONNECTIONS_URL = 'https://myaccount.google.com/permissions';

// 탈퇴하고 첫 화면으로 왔을 때 한 번 보여준다.
export function AccountDeletedNotice() {
  const { isDeleted, clearDeletion } = useLogin();
  const clear = useEffectEvent(clearDeletion);

  // 다른 페이지로 떠나면 지운다. 개발 중에는 React가 처음 그릴 때도 이 정리를
  // 한 번 부르므로, 주소가 바뀌었는지 확인한다.
  useEffect(
    () => () => {
      if (window.location.pathname !== '/') clear();
    },
    [],
  );

  if (!isDeleted) return null;
  return (
    <div className={styles.deletedNotice}>
      <p ref={focusNotice} tabIndex={-1}>
        Your account has been deleted. Nori may still be listed in your Google
        Account.
      </p>
      <a
        href={GOOGLE_CONNECTIONS_URL}
        target="_blank"
        rel="noreferrer"
        className={noticeLink}
      >
        Remove it there (new tab)
      </a>
    </div>
  );
}

// 누른 버튼이 사라졌으므로 키보드 위치를 안내로 옮긴다. 화면을 읽어주는 프로그램도 안내를 읽는다.
function focusNotice(element: HTMLElement | null) {
  element?.focus();
}
