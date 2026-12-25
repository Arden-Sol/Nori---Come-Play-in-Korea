import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ItemLikeButton } from '@/components/LikeButton';
import { ItemName } from '@/components/ItemName';
import { ItemPhoto } from '@/components/ItemPhoto';
import { PhotoCredit } from '@/components/PhotoCredit';
import { RatingSummary } from '@/components/RatingSummary';
import { formatPeriod } from '@/lib/format-period';
import {
  pageLayout,
  pageTitle,
  sectionTitle,
  subText,
} from '@/styles/common.css';
import { Comments } from './Comments';
import { findItem } from './find-item';
import * as styles from './ItemDetail.css';
import { ItemDetailSkeleton } from './ItemDetailSkeleton';
import { NearbyPlaces } from './NearbyPlaces';
import { VisitInfo } from './VisitInfo';

type ItemDetailProps = PageProps<'/items/[id]'>;

export function ItemDetail(props: ItemDetailProps) {
  return (
    <div className={pageLayout}>
      <Suspense fallback={<ItemDetailSkeleton />}>
        <ItemContent {...props} />
      </Suspense>
    </div>
  );
}

// 제목을 정하지 못해도 본문이 안내나 에러를 보여주므로 기본 제목을 쓴다.
export async function itemDetailMetadata(
  params: ItemDetailProps['params'],
): Promise<Metadata> {
  const item = await findItem((await params).id).catch(() => null);
  return item ? { title: item.name } : {};
}

async function ItemContent({ params, searchParams }: ItemDetailProps) {
  const item = await findItem((await params).id);
  if (!item) notFound();

  const { name, nameKo, latitude, longitude } = item;

  const place = [item.region, item.category].filter(Boolean).join(' · ');
  // 대표 사진이 없으면 추가 사진의 첫 장을 대신 크게 보여준다.
  const [mainPhoto, ...morePhotos] = [item.imageUrl, ...item.images].filter(
    (url) => url !== null,
  );

  return (
    <article className={styles.article}>
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <h1 className={pageTitle}>
            <ItemName name={item.name} nameKo={item.nameKo} />
          </h1>
          <ItemLikeButton
            itemId={item.id}
            name={item.name}
            isLiked={item.isLiked}
            likeCount={item.likeCount}
            variant="count"
          />
        </div>
        {place && <p className={subText}>{place}</p>}
        {item.startDate && item.endDate && (
          <p className={subText}>
            {formatPeriod(item.startDate, item.endDate)}
          </p>
        )}
        <p>
          {item.averageRating === null ? (
            'No comments yet'
          ) : (
            <RatingSummary
              averageRating={item.averageRating}
              commentCount={item.commentCount}
            />
          )}
        </p>
      </header>

      <div className={styles.photos}>
        <ItemPhoto type={item.type} imageUrl={mainPhoto} alt={item.name} />
        {mainPhoto && <PhotoCredit />}
      </div>

      {item.description && (
        <section className={styles.section}>
          <h2 className={sectionTitle}>About</h2>
          <p className={styles.text}>{item.description}</p>
        </section>
      )}

      <VisitInfo
        address={item.address}
        place={{ name, nameKo, latitude, longitude }}
        entries={item.visitInfo}
        homepageUrl={item.homepageUrl}
      />

      <NearbyPlaces item={item} searchParams={searchParams} />

      <Comments
        key={item.id}
        itemId={item.id}
        isUpcoming={item.status === 'UPCOMING'}
      />

      {morePhotos.length > 0 && (
        <section className={styles.section}>
          <h2 className={sectionTitle}>More photos</h2>
          <ul className={styles.morePhotos}>
            {morePhotos.map((url, index) => (
              <li key={url}>
                <ItemPhoto
                  type={item.type}
                  imageUrl={url}
                  alt={`${item.name}, photo ${index + 2}`}
                />
              </li>
            ))}
          </ul>
          <PhotoCredit />
        </section>
      )}
    </article>
  );
}
