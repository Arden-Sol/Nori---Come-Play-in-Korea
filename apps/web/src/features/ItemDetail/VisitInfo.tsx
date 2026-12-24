import { sectionTitle } from '@/styles/common.css';
import * as styles from './ItemDetail.css';

type VisitInfoProps = {
  address: string | null;
  entries: { label: string; text: string }[];
  homepageUrl: string | null;
};

// 비어 있는 항목은 보여주지 않는다.
export function VisitInfo({ address, entries, homepageUrl }: VisitInfoProps) {
  if (!address && entries.length === 0 && !homepageUrl) return null;

  return (
    <section className={styles.section}>
      <h2 className={sectionTitle}>Visitor information</h2>
      <dl className={styles.info}>
        {address && (
          <div className={styles.infoRow}>
            <dt className={styles.infoLabel}>Address</dt>
            <dd>{address}</dd>
          </div>
        )}
        {entries.map(({ label, text }) => (
          <div key={label} className={styles.infoRow}>
            <dt className={styles.infoLabel}>{label}</dt>
            <dd className={styles.text}>{text}</dd>
          </div>
        ))}
        {homepageUrl && (
          <div className={styles.infoRow}>
            <dt className={styles.infoLabel}>Website</dt>
            <dd>
              <a
                href={homepageUrl}
                target="_blank"
                rel="noreferrer"
                className={styles.website}
              >
                Visit website (new tab)
              </a>
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}
