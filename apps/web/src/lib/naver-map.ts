type MapPlace = {
  latitude: number | null;
  longitude: number | null;
  nameKo: string;
};

// 네이버 지도에서 장소의 위치를 여는 주소. 좌표가 없으면 null이다.
// 공식 문서에 없는 형식이라 바뀔 수 있으므로 이 주소는 여기에서만 만든다.
export function naverMapUrl({
  latitude,
  longitude,
  nameKo,
}: MapPlace): string | null {
  if (latitude === null || longitude === null) return null;
  return `https://map.naver.com/?lng=${longitude}&lat=${latitude}&title=${encodeURIComponent(nameKo)}`;
}
