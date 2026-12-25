import type { ComponentProps } from 'react';
import { sectionTitle } from '@/styles/common.css';
import { DirectionsButton } from './DirectionsButton';
import * as styles from './ItemDetail.css';

type VisitInfoProps = {
  address: string | null;
  // 길찾기의 목적지
  place: ComponentProps<typeof DirectionsButton>['place'];
  entries: { label: string; text: string }[];
  homepageUrl: string | null;
};

// 비어 있는 항목은 보여주지 않는다.
export function VisitInfo({
  address,
  place,
  entries,
  homepageUrl,
}: VisitInfoProps) {
  const hasAddress = Boolean(address) || place.latitude !== null;
  if (!hasAddress && entries.length === 0 && !homepageUrl) return null;

  return (
    <section className={styles.section}>
      <h2 className={sectionTitle}>Visitor information</h2>
      <dl className={styles.info}>
        {hasAddress && (
          <div className={styles.infoRow}>
            <dt className={styles.infoLabel}>Address</dt>
            <dd className={styles.address}>
              {address}
              <DirectionsButton place={place} />
            </dd>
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
                className={styles.externalLink}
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
