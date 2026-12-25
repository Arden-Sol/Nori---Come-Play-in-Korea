'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { ItemName } from '@/components/ItemName';
import { ICONS } from '@/components/ItemPhoto';
import type { ItemDetailQuery, NearbyPlacesQuery } from '@/gql/graphql';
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

// 처음에 이보다 더 확대하지 않는다. 숫자가 클수록 좁은 곳을 자세히 보여준다.
const MAX_ZOOM = { itemOnly: 15, withPlaces: 17 };

// 표시가 지도의 끝이나 확대 버튼에 가리지 않게 남기는 자리
const FIT_MARGIN = { top: 72, right: 64, bottom: 40, left: 64 };

const Z_INDEX = { place: 1, item: 2, selected: 3 };

export type MapItem = Pick<
  ItemDetailQuery['item'],
  'id' | 'type' | 'name' | 'nameKo' | 'latitude' | 'longitude'
>;

type NearbyPlace = NearbyPlacesQuery['nearbyPlaces']['places'][number];

type MapPlace = Pick<
  NearbyPlace,
  'id' | 'type' | 'name' | 'nameKo' | 'latitude' | 'longitude'
>;

// 지도에서 표시 하나가 놓이는 자리. 시장 안의 가게들처럼 좌표가 같은 장소는 한자리에 모은다.
type Spot = {
  key: string;
  latitude: number;
  longitude: number;
  places: (MapItem | MapPlace)[];
};

type ItemMapProps = {
  item: MapItem;
  // 목록에 보이는 근처 장소
  places: MapPlace[];
};

// 좌표가 없으면 아무것도 보여주지 않는다.
export function ItemMap({ item, places }: ItemMapProps) {
  const { latitude, longitude } = item;
  const [hasFailed, setHasFailed] = useState(false);

  if (latitude === null || longitude === null) return null;
  return hasFailed ? (
    <MapError mapUrl={naverMapUrl(item)} onRetry={() => setHasFailed(false)} />
  ) : (
    <MapView
      item={{ ...item, latitude, longitude }}
      places={places}
      onError={() => setHasFailed(true)}
    />
  );
}

type MapViewProps = {
  item: MapItem & { latitude: number; longitude: number };
  places: MapPlace[];
  // 네이버 지도를 불러오지 못했을 때
  onError: () => void;
};

function MapView({ item, places, onError }: MapViewProps) {
  const { latitude, longitude } = item;
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<naver.maps.Map>();
  const [selectedKey, setSelectedKey] = useState<string>();
  const handleError = useEffectEvent(onError);

  const itemSpot: Spot = { key: 'ITEM', latitude, longitude, places: [item] };
  const spots = [itemSpot, ...groupBySpot(places)];
  // 탭을 바꿔 고른 자리가 없어지면 이름도 함께 사라진다.
  const selected = spots.find(({ key }) => key === selectedKey);

  const latitudes = spots.map((spot) => spot.latitude);
  const longitudes = spots.map((spot) => spot.longitude);
  const south = Math.min(...latitudes);
  const north = Math.max(...latitudes);
  const west = Math.min(...longitudes);
  const east = Math.max(...longitudes);
  const maxZoom = places.length > 0 ? MAX_ZOOM.withPlaces : MAX_ZOOM.itemOnly;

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

  // 아이템과 근처 장소가 모두 보이게 맞춘다. 보여줄 범위가 같으면 사용자가 움직인 지도를 그대로 둔다.
  useEffect(() => {
    map?.fitBounds(
      new naver.maps.LatLngBounds(
        new naver.maps.LatLng(south, west),
        new naver.maps.LatLng(north, east),
      ),
      { ...FIT_MARGIN, maxZoom },
    );
  }, [map, south, north, west, east, maxZoom]);

  return (
    <section aria-label={`Map of ${item.name}`} className={styles.frame}>
      <div className={styles.mapArea}>
        <div ref={container} className={styles.map} />
        {map ? (
          <>
            <ZoomButtons map={map} />
            {spots.map((spot) => {
              const isItem = spot === itemSpot;
              const isSelected = spot === selected;
              const zIndex = isItem ? Z_INDEX.item : Z_INDEX.place;
              return (
                <MapMarker
                  key={spot.key}
                  map={map}
                  latitude={spot.latitude}
                  longitude={spot.longitude}
                  zIndex={isSelected ? Z_INDEX.selected : zIndex}
                >
                  <Pin
                    spot={spot}
                    isItem={isItem}
                    isSelected={isSelected}
                    onSelect={() => setSelectedKey(spot.key)}
                  />
                </MapMarker>
              );
            })}
          </>
        ) : (
          <output className={visuallyHidden}>Loading map</output>
        )}
      </div>
      {/* 네이버 로고를 가리지 않게 지도 위가 아니라 아래에 둔다. */}
      <div aria-live="polite">
        {selected?.places.map((place) => (
          <SelectedPlace key={place.id} place={place} />
        ))}
      </div>
    </section>
  );
}

function groupBySpot(places: MapPlace[]): Spot[] {
  const spots = new Map<string, Spot>();
  for (const place of places) {
    const { latitude, longitude } = place;
    const key = `${latitude},${longitude}`;
    const spot = spots.get(key) ?? { key, latitude, longitude, places: [] };
    spot.places.push(place);
    spots.set(key, spot);
  }
  return [...spots.values()];
}

function createMap(
  container: HTMLElement,
  latitude: number,
  longitude: number,
): naver.maps.Map {
  return new naver.maps.Map(container, {
    center: new naver.maps.LatLng(latitude, longitude),
    zoom: MAX_ZOOM.itemOnly,
    // 손가락이나 휠로 지도 위를 지나가면 지도가 아니라 페이지가 움직이게 한다.
    draggable: !matchMedia('(pointer: coarse)').matches,
    scrollWheel: false,
  });
}

type PinProps = {
  spot: Spot;
  isItem: boolean;
  isSelected: boolean;
  onSelect: () => void;
};

function Pin({ spot, isItem, isSelected, onSelect }: PinProps) {
  const [firstPlace] = spot.places;
  if (!firstPlace) return null;

  const Icon = ICONS[firstPlace.type];
  const names = spot.places.map((place) => place.name).join(', ');
  // 표시의 내용은 아래의 목록에도 모두 있어 키보드로 옮겨 다닐 때는 건너뛴다.
  // 지도 밖의 표시로 옮겨 가면 브라우저가 지도와 페이지를 엉뚱한 곳으로 움직인다.
  return (
    <button
      type="button"
      tabIndex={-1}
      title={names}
      aria-label={names}
      aria-pressed={isSelected}
      onClick={onSelect}
      className={isItem ? styles.itemPin : styles.placePin}
    >
      <span className={isItem ? styles.itemPinShape : styles.placePinShape}>
        <Icon className={isItem ? styles.itemPinIcon : styles.placePinIcon} />
      </span>
      {spot.places.length > 1 && (
        <span className={styles.pinCount}>{spot.places.length}</span>
      )}
    </button>
  );
}

function SelectedPlace({ place }: { place: MapItem | MapPlace }) {
  const mapUrl = naverMapUrl(place);
  return (
    <div className={styles.selected}>
      <p className={styles.selectedName}>
        <ItemName name={place.name} nameKo={place.nameKo} />
      </p>
      {mapUrl && (
        <a
          href={mapUrl}
          target="_blank"
          rel="noreferrer"
          className={noticeLink}
        >
          Naver Map (new tab)
        </a>
      )}
    </div>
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
