import { PhotoCredit } from '@/components/PhotoCredit';
import { container } from '@/styles/common.css';
import { MapCredit } from './MapCredit';
import * as styles from './Footer.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={container}>
        <PhotoCredit />
        <MapCredit />
      </div>
    </footer>
  );
}
