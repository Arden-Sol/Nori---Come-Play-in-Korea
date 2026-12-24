'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import * as styles from './Header.css';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/festivals', label: 'Festivals' },
  { href: '/attractions', label: 'Attractions' },
] as const;

export function HeaderNav() {
  return <NavLinks pathname={usePathname()} />;
}

// pathname을 아직 모르면 고른 표시 없이 링크만 보여준다.
export function NavLinks({ pathname }: { pathname?: string }) {
  return (
    <nav aria-label="Main" className={styles.nav}>
      <ul className={styles.links}>
        {LINKS.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              className={styles.link}
              aria-current={pathname === href ? 'page' : undefined}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
