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

type Coordinates = { latitude: number; longitude: number };

// 네이버 지도의 길찾기에서 목적지까지의 대중교통 길을 여는 주소.
// 출발지가 없으면 비워 두고, 사용자가 네이버 지도에서 직접 넣는다.
export function naverDirectionsUrl(
  destination: Coordinates & { nameKo: string },
  origin?: Coordinates,
): string {
  const start = origin ? directionsPoint(origin, 'My location') : '-';
  const end = directionsPoint(destination, destination.nameKo);
  return `https://map.naver.com/p/directions/${start}/${end}/-/transit`;
}

// 길찾기 주소의 좌표는 위도와 경도가 아니라 웹 메르카토르(EPSG:3857)로 적는다.
const EARTH_RADIUS = 6_378_137;

function directionsPoint({ latitude, longitude }: Coordinates, name: string) {
  const radians = Math.PI / 180;
  const x = EARTH_RADIUS * longitude * radians;
  const y =
    EARTH_RADIUS * Math.log(Math.tan(Math.PI / 4 + (latitude * radians) / 2));
  // 쉼표와 빗금은 주소에서 값을 나누는 글자라 이름에서 뺀다.
  const safeName = name.replaceAll(/[,/]/g, ' ');
  return `${x.toFixed(4)},${y.toFixed(4)},${encodeURIComponent(safeName)}`;
}
