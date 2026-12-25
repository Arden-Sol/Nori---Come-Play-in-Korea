'use client';

import { useState } from 'react';
import { findCurrentPosition } from '@/lib/current-position';
import { naverDirectionsUrl } from '@/lib/naver-map';
import { visuallyHidden } from '@/styles/common.css';
import * as styles from './DirectionsButton.css';

type DirectionsButtonProps = {
  place: {
    name: string;
    nameKo: string;
    latitude: number | null;
    longitude: number | null;
  };
};

// 새 탭을 바로 열지 못했을 때 보여줄 안내와 링크
type Fallback = { message: string; url: string };

// 현재 위치에서 장소까지 가는 길을 네이버 지도에서 연다.
// 좌표가 없으면 아무것도 보여주지 않는다.
export function DirectionsButton({ place }: DirectionsButtonProps) {
  const { name, nameKo, latitude, longitude } = place;
  const [isFinding, setIsFinding] = useState(false);
  const [fallback, setFallback] = useState<Fallback>();

  if (latitude === null || longitude === null) return null;
  const destination = { nameKo, latitude, longitude };

  async function openDirections() {
    if (isFinding) return;
    setFallback(undefined);
    setIsFinding(true);
    const origin = await findCurrentPosition();
    setIsFinding(false);

    if (!origin) {
      setFallback({
        message:
          'We can’t use your current location. Please enter your starting point in Naver Map.',
        url: naverDirectionsUrl(destination),
      });
      return;
    }
    const url = naverDirectionsUrl(destination, origin);
    // 위치를 받는 데 오래 걸리면 브라우저가 새 탭을 막는다.
    if (!openNewTab(url)) {
      setFallback({ message: 'Your directions are ready.', url });
    }
  }

  return (
    <div className={styles.directions}>
      <button
        type="button"
        onClick={openDirections}
        aria-disabled={isFinding}
        className={styles.button}
      >
        {isFinding ? 'Finding you…' : 'Directions'}
        <span className={visuallyHidden}>
          {' '}
          to {name} (opens Naver Map in a new tab)
        </span>
      </button>
      <output>
        {fallback && (
          <span className={styles.fallback}>
            {fallback.message}
            <a
              href={fallback.url}
              target="_blank"
              rel="noreferrer"
              className={styles.link}
            >
              Open Naver Map (new tab)
            </a>
          </span>
        )}
      </output>
    </div>
  );
}

function openNewTab(url: string): boolean {
  // noopener를 넣으면 열렸는지 알 수 없어, 연 뒤에 이 페이지와의 연결을 끊는다.
  const tab = window.open(url, '_blank');
  if (!tab) return false;
  tab.opener = null;
  return true;
}
