type Position = { latitude: number; longitude: number };

const TIME_LIMIT = 10_000;

// 현재 위치를 받는다. 거부하거나, 10초 안에 받지 못하거나, 한국 밖이면 null이다.
// 받은 위치는 네이버 길찾기 주소를 만드는 데만 쓴다. 우리 서버로 보내거나 저장하지 않는다.
export function findCurrentPosition(): Promise<Position | null> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) {
      resolve(null);
      return;
    }
    // 앱 안의 화면에서는 성공도 실패도 알려주지 않을 수 있어 시간을 직접 잰다.
    setTimeout(() => resolve(null), TIME_LIMIT);
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude, longitude } }) =>
        resolve(
          isInKorea(latitude, longitude) ? { latitude, longitude } : null,
        ),
      () => resolve(null),
      { timeout: TIME_LIMIT, maximumAge: 60_000 },
    );
  });
}

// API의 places/coordinates.ts와 같은 범위
function isInKorea(latitude: number, longitude: number): boolean {
  return (
    latitude >= 33 && latitude <= 39 && longitude >= 124 && longitude <= 132
  );
}
