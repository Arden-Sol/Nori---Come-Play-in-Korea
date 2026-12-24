import { container, subText } from '@/styles/common.css';
import * as styles from './Footer.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <p className={`${container} ${subText}`}>
        Photos: Korea Tourism Organization (<span lang="ko">한국관광공사</span>)
      </p>
    </footer>
  );
}
