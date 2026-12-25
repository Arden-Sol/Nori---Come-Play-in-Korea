'use client';

import { type ReactNode, useEffect, useEffectEvent } from 'react';
import { useLogin } from '@/providers/LoginProvider';

// 서버에서는 비회원이었는데 브라우저에는 회원으로 보일 때 목록 자리에 놓는다.
// 방금 로그인했으면 곧 새 목록이 오므로 기다리고, 로그인이 풀렸으면 로그인 안내로 바꾼다.
export function SignedOutItems({ children }: { children: ReactNode }) {
  const { checkLogin } = useLogin();
  const check = useEffectEvent(checkLogin);

  useEffect(() => {
    void check();
  }, []);

  return children;
}
