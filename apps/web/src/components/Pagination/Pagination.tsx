import Link from 'next/link';
import { pageHref, visiblePages } from './pages';
import * as styles from './Pagination.css';

type PaginationProps = { basePath: string; page: number; totalPages: number };

export function Pagination({ basePath, page, totalPages }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pages" className={styles.pagination}>
      {page > 1 && (
        <Link
          href={pageHref(basePath, page - 1)}
          className={`${styles.link} ${styles.previous}`}
        >
          Previous
        </Link>
      )}
      <ul className={styles.numbers}>
        {visiblePages(page, totalPages).map((number, index, numbers) => (
          <li key={number} className={styles.number}>
            {number - (numbers[index - 1] ?? 0) > 1 && (
              <span aria-hidden="true" className={styles.gap}>
                …
              </span>
            )}
            <Link
              href={pageHref(basePath, number)}
              aria-label={`Page ${number}`}
              aria-current={number === page ? 'page' : undefined}
              className={styles.link}
            >
              {number}
            </Link>
          </li>
        ))}
      </ul>
      {page < totalPages && (
        <Link
          href={pageHref(basePath, page + 1)}
          className={`${styles.link} ${styles.next}`}
        >
          Next
        </Link>
      )}
    </nav>
  );
}
