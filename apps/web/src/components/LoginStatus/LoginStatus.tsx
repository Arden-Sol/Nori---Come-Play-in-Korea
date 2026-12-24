'use client';

import { useState } from 'react';
import { isInAppBrowser } from '@/lib/in-app-browser';
import { useLogin } from '@/providers/LoginProvider';
import { GoogleButton } from './GoogleButton';
import { InAppNotice } from './InAppNotice';
import { LOGIN_ERROR } from './LoginButton';
import * as styles from './LoginStatus.css';

const LOGOUT_ERROR = 'We couldn’t sign you out. Please try again.';

export function LoginStatus() {
  const { user, login, logout } = useLogin();
  const [failed, setFailed] = useState<'login' | 'logout' | null>(null);

  // 확인하는 동안에는 자리만 비워 둔다.
  if (user === undefined) return <div className={styles.status} />;

  // user는 브라우저에서만 정해지므로 여기부터 navigator를 쓸 수 있다.
  if (user === null && isInAppBrowser(navigator.userAgent)) {
    return <InAppNotice />;
  }

  async function run(name: 'login' | 'logout', action: () => Promise<void>) {
    setFailed(null);
    await action().catch(() => setFailed(name));
  }

  // 페이지 안의 다른 버튼으로 로그인할 수도 있어, 지금 상태와 맞는 안내만 보여준다.
  const error = user
    ? failed === 'logout' && LOGOUT_ERROR
    : failed === 'login' && LOGIN_ERROR;

  return (
    <>
      <div className={styles.status}>
        {user ? (
          <>
            <span className={styles.name}>{user.name}</span>
            <button
              type="button"
              className={styles.button}
              onClick={() => run('logout', logout)}
            >
              Sign out
            </button>
          </>
        ) : (
          <GoogleButton
            onToken={(idToken) => run('login', () => login(idToken))}
            onError={() => setFailed('login')}
          />
        )}
      </div>
      {error && (
        <p role="alert" className={`${styles.message} ${styles.error}`}>
          {error}
        </p>
      )}
    </>
  );
}
