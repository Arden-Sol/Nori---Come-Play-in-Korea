import Link from 'next/link';
import { visiblePages } from './pages';
import * as styles from './Pagination.css';

type PaginationProps = {
  page: number;
  totalPages: number;
  hrefOf: (page: number) => string;
};

export function Pagination({ page, totalPages, hrefOf }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pages" className={styles.pagination}>
      {page > 1 && (
        <Link
          href={hrefOf(page - 1)}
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
              href={hrefOf(number)}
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
          href={hrefOf(page + 1)}
          className={`${styles.link} ${styles.next}`}
        >
          Next
        </Link>
      )}
    </nav>
  );
}
