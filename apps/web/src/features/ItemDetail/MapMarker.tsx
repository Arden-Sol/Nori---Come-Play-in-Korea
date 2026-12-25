'use client';

import { type ReactNode, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { removeFromNaverMap } from '@/lib/naver-map-script';

type MapMarkerProps = {
  map: naver.maps.Map;
  latitude: number;
  longitude: number;
  title: string;
  children: ReactNode;
};

// 네이버 지도의 표시 안에 우리 화면 요소를 그린다.
export function MapMarker({
  map,
  latitude,
  longitude,
  title,
  children,
}: MapMarkerProps) {
  // 지도를 불러온 뒤 브라우저에서만 그리므로 document를 바로 쓸 수 있다.
  const [content] = useState(() => document.createElement('div'));

  useEffect(() => {
    const marker = new naver.maps.Marker({
      map,
      position: new naver.maps.LatLng(latitude, longitude),
      title,
      icon: { content },
    });
    return () => removeFromNaverMap(() => marker.setMap(null));
  }, [map, latitude, longitude, title, content]);

  return createPortal(children, content);
}
