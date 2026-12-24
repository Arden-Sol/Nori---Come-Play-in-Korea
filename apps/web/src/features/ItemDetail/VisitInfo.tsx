import { sectionTitle } from '@/styles/common.css';
import * as styles from './ItemDetail.css';

type VisitInfoProps = {
  address: string | null;
  // 좌표가 없으면 null이고 지도 링크를 보여주지 않는다.
  mapUrl: string | null;
  entries: { label: string; text: string }[];
  homepageUrl: string | null;
};

// 비어 있는 항목은 보여주지 않는다.
export function VisitInfo({
  address,
  mapUrl,
  entries,
  homepageUrl,
}: VisitInfoProps) {
  if (!address && !mapUrl && entries.length === 0 && !homepageUrl) return null;

  return (
    <section className={styles.section}>
      <h2 className={sectionTitle}>Visitor information</h2>
      <dl className={styles.info}>
        {(address || mapUrl) && (
          <div className={styles.infoRow}>
            <dt className={styles.infoLabel}>Address</dt>
            <dd className={styles.address}>
              {address}
              {mapUrl && (
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.externalLink}
                >
                  Open in Naver Map (new tab)
                </a>
              )}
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
