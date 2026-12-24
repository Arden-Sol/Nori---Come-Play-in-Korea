import type { ItemType, NearbyPlaceType } from '@/gql/graphql';
import { ICONS } from './icons';
import * as styles from './ItemPhoto.css';

type ItemPhotoProps = {
  type: ItemType | NearbyPlaceType;
  imageUrl: string | null | undefined;
  // 바로 옆에 이름이 있어 설명이 겹치면 빈 글자를 준다.
  alt: string;
};

export function ItemPhoto({ type, imageUrl, alt }: ItemPhotoProps) {
  if (!imageUrl) {
    const Icon = ICONS[type];
    return (
      <div className={styles.frame}>
        <Icon className={styles.icon} />
        <span className={styles.noPhoto}>No photo</span>
      </div>
    );
  }

  return (
    <div className={styles.frame}>
      {/* 변경이 금지된 사진이 있어 next/image로 바꾸지 않고 원본을 그대로 보여준다. */}
      {/* oxlint-disable-next-line next/no-img-element */}
      <img src={imageUrl} alt={alt} loading="lazy" className={styles.photo} />
    </div>
  );
}
