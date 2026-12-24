'use client';

import { notice, pageTitle } from '@/styles/common.css';
import * as styles from './ErrorMessage.css';

export function ErrorMessage({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className={notice}>
      <h1 className={pageTitle}>We couldn’t load this page</h1>
      <p>Something went wrong on our side. Please try again in a moment.</p>
      <button type="button" onClick={onRetry} className={styles.retry}>
        Try again
      </button>
    </div>
  );
}
