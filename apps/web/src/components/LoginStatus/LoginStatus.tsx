'use client';

import { useState } from 'react';
import { isInAppBrowser } from '@/lib/in-app-browser';
import { useLogin } from '@/providers/LoginProvider';
import { GoogleButton } from './GoogleButton';
import { InAppNotice } from './InAppNotice';
import * as styles from './LoginStatus.css';

const LOGIN_ERROR = 'We couldn’t sign you in. Please try again.';
const LOGOUT_ERROR = 'We couldn’t sign you out. Please try again.';

export function LoginStatus() {
  const { user, login, logout } = useLogin();
  const [error, setError] = useState<string | null>(null);

  // 확인하는 동안에는 자리만 비워 둔다.
  if (user === undefined) return <div className={styles.status} />;

  // user는 브라우저에서만 정해지므로 여기부터 navigator를 쓸 수 있다.
  if (user === null && isInAppBrowser(navigator.userAgent)) {
    return <InAppNotice />;
  }

  async function run(action: () => Promise<void>, message: string) {
    setError(null);
    await action().catch(() => setError(message));
  }

  return (
    <>
      <div className={styles.status}>
        {user ? (
          <>
            <span className={styles.name}>{user.name}</span>
            <button
              type="button"
              className={styles.button}
              onClick={() => run(logout, LOGOUT_ERROR)}
            >
              Sign out
            </button>
          </>
        ) : (
          <GoogleButton
            onToken={(idToken) => run(() => login(idToken), LOGIN_ERROR)}
            onError={() => setError(LOGIN_ERROR)}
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
