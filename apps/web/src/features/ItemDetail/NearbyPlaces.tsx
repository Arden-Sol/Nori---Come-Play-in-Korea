import Link from 'next/link';
import { Suspense } from 'react';
import { ItemName } from '@/components/ItemName';
import { ItemPhoto } from '@/components/ItemPhoto';
import type { NearbyPlacesQuery, NearbyPlaceType } from '@/gql/graphql';
import { formatDistance } from '@/lib/format-distance';
import { naverMapUrl } from '@/lib/naver-map';
import {
  notice,
  noticeLink,
  sectionTitle,
  subText,
  visuallyHidden,
} from '@/styles/common.css';
import { findNearbyPlaces } from './find-nearby-places';
import { section } from './ItemDetail.css';
import { NearbyErrorBoundary } from './NearbyError';
import * as styles from './NearbyPlaces.css';
import { NearbyTabStatus } from './NearbyTabStatus';

const MAX_PLACES = 12;

const TYPE_LABELS: Record<NearbyPlaceType, string> = {
  RESTAURANT: 'Food & drink',
  SHOPPING: 'Shopping',
  ACCOMMODATION: 'Accommodation',
  ATTRACTION: 'Attraction',
  CULTURE: 'Arts & culture',
  LEISURE: 'Sports & leisure',
};

const TAB_LABELS = { ...TYPE_LABELS, ATTRACTION: 'Attractions' };

type NearbyPlacesProps = {
  itemId: number;
  searchParams: PageProps<'/items/[id]'>['searchParams'];
};

export function NearbyPlaces(props: NearbyPlacesProps) {
  return (
    <section className={section}>
      <h2 className={sectionTitle}>Nearby places</h2>
      <NearbyErrorBoundary>
        <Suspense fallback={<NearbySkeleton />}>
          <NearbyContent {...props} />
        </Suspense>
      </NearbyErrorBoundary>
    </section>
  );
}

async function NearbyContent({ itemId, searchParams }: NearbyPlacesProps) {
  const selected = readType((await searchParams).nearby);
  const { types, places } = await findNearbyPlaces(itemId, selected);

  if (types.length === 0) {
    return (
      <div className={notice}>
        <p>We don’t have any places to show within 5 km.</p>
        <Link href="/attractions" className={noticeLink}>
          See all attractions
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className={subText}>Within 5 km. Distances are in a straight line.</p>
      <nav aria-label="Types of nearby places" className={styles.tabs}>
        {[undefined, ...types].map((type) => (
          // 탭을 바꿔도 뒤로 가면 보던 목록으로 돌아가게 주소를 바꿔 넣는다.
          <Link
            key={type ?? 'ALL'}
            href={`/items/${itemId}${type ? `?nearby=${type}` : ''}`}
            replace
            scroll={false}
            aria-current={type === selected ? 'true' : undefined}
            className={styles.tab}
          >
            {type ? TAB_LABELS[type] : 'All'}
            <NearbyTabStatus />
          </Link>
        ))}
      </nav>
      {places.length > 0 ? (
        <ul className={styles.grid}>
          {places.map((place) => (
            <li key={place.id} className={styles.card}>
              <NearbyCard place={place} />
            </li>
          ))}
        </ul>
      ) : (
        <p>There is nothing of this type nearby. Please choose another type.</p>
      )}
    </>
  );
}

type NearbyPlace = NearbyPlacesQuery['nearbyPlaces']['places'][number];

function NearbyCard({ place }: { place: NearbyPlace }) {
  const mapUrl = naverMapUrl(place);
  return (
    <>
      <ItemPhoto type={place.type} imageUrl={place.imageUrl} alt="" />
      <div className={styles.body}>
        <p className={styles.name}>
          <ItemName name={place.name} nameKo={place.nameKo} />
        </p>
        <p className={subText}>{TYPE_LABELS[place.type]}</p>
        <p className={subText}>{formatDistance(place.distance)}</p>
        {mapUrl && (
          <a
            href={mapUrl}
            target="_blank"
            rel="noreferrer"
            className={styles.mapLink}
          >
            <span>
              Naver Map (new tab)
              <span className={visuallyHidden}>: {place.name}</span>
            </span>
          </a>
        )}
      </div>
    </>
  );
}

// 불러오는 동안 탭과 카드가 들어갈 자리를 보여준다.
function NearbySkeleton() {
  return (
    <>
      <output className={visuallyHidden}>Loading nearby places</output>
      <div className={styles.tabsSkeleton} />
      <div className={styles.grid} aria-hidden="true">
        {Array.from({ length: MAX_PLACES }, (_, index) => (
          <div key={index} className={styles.cardSkeleton} />
        ))}
      </div>
    </>
  );
}

// 정해 둔 종류가 아니면 전체를 보여준다.
function readType(
  value: string | string[] | undefined,
): NearbyPlaceType | undefined {
  return typeof value === 'string' && Object.hasOwn(TYPE_LABELS, value)
    ? (value as NearbyPlaceType)
    : undefined;
}
