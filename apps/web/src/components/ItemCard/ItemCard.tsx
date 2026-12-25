import Link from 'next/link';
import { ItemLikeButton } from '@/components/LikeButton';
import { ItemName } from '@/components/ItemName';
import { ItemPhoto } from '@/components/ItemPhoto';
import { RatingSummary } from '@/components/RatingSummary';
import { graphql } from '@/gql';
import type { ItemCardFragment } from '@/gql/graphql';
import { formatPeriod } from '@/lib/format-period';
import { subText } from '@/styles/common.css';
import * as styles from './ItemCard.css';

export const ItemCardFields = graphql(`
  fragment ItemCard on Item {
    id
    type
    name
    nameKo
    region
    imageUrl
    startDate
    endDate
    status
    category
    averageRating
    commentCount
    likeCount
    isLiked
  }
`);

export function ItemCard({ item }: { item: ItemCardFragment }) {
  const place = [item.region, item.category].filter(Boolean).join(' · ');

  return (
    // 링크 안에 버튼을 넣을 수 없어 나란히 두고, 버튼을 사진 위에 겹친다.
    <div className={styles.root}>
      <Link href={`/items/${item.id}`} className={styles.card}>
        <ItemPhoto type={item.type} imageUrl={item.imageUrl} alt="" />
        <div className={styles.body}>
          {item.status === 'ONGOING' && (
            <span className={styles.ongoing}>Ongoing</span>
          )}
          {item.status === 'UPCOMING' && (
            <span className={styles.upcoming}>Upcoming</span>
          )}
          {item.status === 'ENDED' && (
            <span className={styles.ended}>Ended</span>
          )}
          <p className={styles.name}>
            <ItemName name={item.name} nameKo={item.nameKo} />
          </p>
          {place && <p className={subText}>{place}</p>}
          {item.startDate && item.endDate && (
            <p className={subText}>
              {formatPeriod(item.startDate, item.endDate)}
            </p>
          )}
          {item.averageRating !== null && (
            <p className={subText}>
              <RatingSummary
                averageRating={item.averageRating}
                commentCount={item.commentCount}
              />
            </p>
          )}
        </div>
      </Link>
      <div className={styles.like}>
        <ItemLikeButton
          itemId={item.id}
          name={item.name}
          isLiked={item.isLiked}
          likeCount={item.likeCount}
          variant="icon"
        />
      </div>
    </div>
  );
}
