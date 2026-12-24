'use client';

import { useState } from 'react';
import * as styles from './LoginStatus.css';

// Google이 앱 안의 화면에서는 로그인을 막으므로 다른 브라우저로 안내한다.
export function InAppNotice() {
  const [copied, setCopied] = useState<boolean>();

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={styles.message}>
      <p>To sign in, open this page in Chrome or Safari.</p>
      <button type="button" className={styles.button} onClick={copyLink}>
        Copy link
      </button>
      <output>{copied && 'Link copied.'}</output>
      {copied === false && (
        // 앱이 복사를 막으면 직접 복사할 수 있게 주소를 보여준다.
        <label className={styles.address}>
          Copy this address
          <input
            readOnly
            value={location.href}
            className={styles.addressInput}
            onFocus={(event) => event.currentTarget.select()}
          />
        </label>
      )}
    </div>
  );
}
