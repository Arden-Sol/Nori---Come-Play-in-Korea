'use client';

import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { removeFromNaverMap } from '@/lib/naver-map-script';

type MapMarkerProps = {
  map: naver.maps.Map;
  latitude: number;
  longitude: number;
  // 겹칠 때 숫자가 큰 표시가 위에 온다.
  zIndex: number;
  children: ReactNode;
};

// 네이버 지도의 표시 안에 우리 화면 요소를 그린다.
export function MapMarker({
  map,
  latitude,
  longitude,
  zIndex,
  children,
}: MapMarkerProps) {
  // 지도를 불러온 뒤 브라우저에서만 그리므로 document를 바로 쓸 수 있다.
  const [content] = useState(() => document.createElement('div'));
  const marker = useRef<naver.maps.Marker>(null);
  const firstZIndex = useEffectEvent(() => zIndex);

  // 네이버 지도에서 치운 표시는 다시 넣어도 나오지 않아서 그때마다 새로 만든다.
  useEffect(() => {
    const newMarker = new naver.maps.Marker({
      map,
      position: new naver.maps.LatLng(latitude, longitude),
      zIndex: firstZIndex(),
      icon: { content },
      // 누르는 것은 안에 그린 버튼이 받는다. 켜 두면 마우스 없이 누를 때 네이버 지도가 에러를 낸다.
      clickable: false,
    });
    marker.current = newMarker;
    return () => removeFromNaverMap(() => newMarker.setMap(null));
  }, [map, latitude, longitude, content]);

  // 표시를 새로 만들면 누른 버튼의 키보드 위치를 잃으므로 순서만 바꾼다.
  useEffect(() => {
    marker.current?.setZIndex(zIndex);
  }, [zIndex]);

  return createPortal(children, content);
}
