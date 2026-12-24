import Link from 'next/link';
import { container, pageTitle } from '@/styles/common.css';
import * as styles from './NotFound.css';

type NotFoundProps = { title?: string; message?: string };

export function NotFound({
  title = 'Page not found',
  message = 'The page may have moved, or the address may be wrong.',
}: NotFoundProps) {
  return (
    <div className={`${container} ${styles.notFound}`}>
      <h1 className={pageTitle}>{title}</h1>
      <p>{message}</p>
      <Link href="/" className={styles.homeLink}>
        Go to the home page
      </Link>
    </div>
  );
}
