import Link from 'next/link';
import { container, pageTitle } from '@/styles/common.css';
import * as styles from './NotFound.css';

export function NotFound() {
  return (
    <div className={`${container} ${styles.notFound}`}>
      <h1 className={pageTitle}>Page not found</h1>
      <p>The page may have moved, or the address may be wrong.</p>
      <Link href="/" className={styles.homeLink}>
        Go to the home page
      </Link>
    </div>
  );
}
