'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { ICONS } from '@/components/ItemPhoto';
import type { ItemDetailQuery, ItemType } from '@/gql/graphql';
import { naverMapUrl } from '@/lib/naver-map';
import {
  loadNaverMap,
  onNaverMapAuthFailure,
  removeFromNaverMap,
} from '@/lib/naver-map-script';
import {
  notice,
  noticeLink,
  primaryButton,
  visuallyHidden,
} from '@/styles/common.css';
import * as styles from './ItemMap.css';
import { MapMarker } from './MapMarker';

const FIRST_ZOOM = 15;

export type MapItem = Pick<
  ItemDetailQuery['item'],
  'type' | 'name' | 'nameKo' | 'latitude' | 'longitude'
>;

type ItemMapProps = { item: MapItem };

// 좌표가 없으면 아무것도 보여주지 않는다.
export function ItemMap({ item }: ItemMapProps) {
  const { latitude, longitude } = item;
  const [hasFailed, setHasFailed] = useState(false);

  if (latitude === null || longitude === null) return null;
  return hasFailed ? (
    <MapError mapUrl={naverMapUrl(item)} onRetry={() => setHasFailed(false)} />
  ) : (
    <MapView
      item={item}
      latitude={latitude}
      longitude={longitude}
      onError={() => setHasFailed(true)}
    />
  );
}

type MapViewProps = {
  item: MapItem;
  latitude: number;
  longitude: number;
  // 네이버 지도를 불러오지 못했을 때
  onError: () => void;
};

function MapView({ item, latitude, longitude, onError }: MapViewProps) {
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<naver.maps.Map>();
  const handleError = useEffectEvent(onError);

  useEffect(() => {
    let isCurrent = true;
    let newMap: naver.maps.Map | undefined;

    async function showMap() {
      try {
        await loadNaverMap();
        if (!isCurrent || !container.current) return;
        newMap = createMap(container.current, latitude, longitude);
        setMap(newMap);
      } catch {
        if (isCurrent) handleError();
      }
    }

    const stopListening = onNaverMapAuthFailure(() => handleError());
    void showMap();
    return () => {
      isCurrent = false;
      stopListening();
      setMap(undefined);
      removeFromNaverMap(() => newMap?.destroy());
    };
  }, [latitude, longitude]);

  return (
    <section aria-label={`Map of ${item.name}`} className={styles.frame}>
      <div ref={container} className={styles.map} />
      {map ? (
        <>
          <ZoomButtons map={map} />
          <MapMarker
            map={map}
            latitude={latitude}
            longitude={longitude}
            title={item.name}
          >
            <ItemPin type={item.type} />
          </MapMarker>
        </>
      ) : (
        <output className={visuallyHidden}>Loading map</output>
      )}
    </section>
  );
}

function createMap(
  container: HTMLElement,
  latitude: number,
  longitude: number,
): naver.maps.Map {
  return new naver.maps.Map(container, {
    center: new naver.maps.LatLng(latitude, longitude),
    zoom: FIRST_ZOOM,
    // 손가락이나 휠로 지도 위를 지나가면 지도가 아니라 페이지가 움직이게 한다.
    draggable: !matchMedia('(pointer: coarse)').matches,
    scrollWheel: false,
  });
}

function ItemPin({ type }: { type: ItemType }) {
  const Icon = ICONS[type];
  return (
    <span className={styles.itemPin}>
      <Icon className={styles.itemPinIcon} />
    </span>
  );
}

function ZoomButtons({ map }: { map: naver.maps.Map }) {
  return (
    <div className={styles.zoomButtons}>
      <button
        type="button"
        aria-label="Zoom in"
        className={styles.zoomButton}
        onClick={() => map.setZoom(map.getZoom() + 1)}
      >
        +
      </button>
      <button
        type="button"
        aria-label="Zoom out"
        className={styles.zoomButton}
        onClick={() => map.setZoom(map.getZoom() - 1)}
      >
        −
      </button>
    </div>
  );
}

type MapErrorProps = {
  mapUrl: string | null;
  onRetry: () => void;
};

function MapError({ mapUrl, onRetry }: MapErrorProps) {
  return (
    <div role="alert" className={notice}>
      <p>We couldn’t load the map. Please try again in a moment.</p>
      <button type="button" onClick={onRetry} className={primaryButton}>
        Try again
      </button>
      {mapUrl && (
        <a
          href={mapUrl}
          target="_blank"
          rel="noreferrer"
          className={noticeLink}
        >
          Open in Naver Map (new tab)
        </a>
      )}
    </div>
  );
}
