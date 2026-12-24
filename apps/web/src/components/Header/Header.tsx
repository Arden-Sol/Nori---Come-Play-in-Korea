import Link from 'next/link';
import { Suspense } from 'react';
import { LoginStatus } from '@/components/LoginStatus';
import { container } from '@/styles/common.css';
import * as styles from './Header.css';
import { HeaderNav, NavLinks } from './HeaderNav';

export function Header() {
  return (
    <header className={styles.header}>
      <div className={`${container} ${styles.inner}`}>
        <Link href="/" className={styles.logo}>
          Nori
        </Link>
        <LoginStatus />
        <Suspense fallback={<NavLinks />}>
          <HeaderNav />
        </Suspense>
      </div>
    </header>
  );
}
