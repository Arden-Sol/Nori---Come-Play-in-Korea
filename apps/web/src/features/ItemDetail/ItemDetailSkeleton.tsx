import { visuallyHidden } from '@/styles/common.css';
import * as styles from './ItemDetail.css';

// 불러오는 동안 이름, 사진, 설명이 들어갈 자리를 보여준다.
export function ItemDetailSkeleton() {
  return (
    <div className={styles.article}>
      <output className={visuallyHidden}>Loading</output>
      <div className={styles.titleSkeleton} />
      <div className={styles.photoSkeleton} />
      <div className={styles.textSkeleton} />
    </div>
  );
}
