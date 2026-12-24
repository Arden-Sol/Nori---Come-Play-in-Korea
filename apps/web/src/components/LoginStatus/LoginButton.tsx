'use client';

import { useState } from 'react';
import { isInAppBrowser } from '@/lib/in-app-browser';
import { useLogin } from '@/providers/LoginProvider';
import { GoogleButton } from './GoogleButton';
import { InAppNotice } from './InAppNotice';
import * as styles from './LoginStatus.css';

export const LOGIN_ERROR = 'We couldn’t sign you in. Please try again.';

// 페이지 안에서 로그인을 권할 때 쓴다. 비회원인 것을 확인한 뒤에만 그린다.
export function LoginButton() {
  const { login } = useLogin();
  const [hasFailed, setHasFailed] = useState(false);

  if (isInAppBrowser(navigator.userAgent)) return <InAppNotice />;

  async function handleToken(idToken: string) {
    setHasFailed(false);
    await login(idToken).catch(() => setHasFailed(true));
  }

  return (
    <div>
      <GoogleButton onToken={handleToken} onError={() => setHasFailed(true)} />
      {hasFailed && (
        <p role="alert" className={styles.error}>
          {LOGIN_ERROR}
        </p>
      )}
    </div>
  );
}
