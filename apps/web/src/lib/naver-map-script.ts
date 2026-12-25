/// <reference types="navermaps" />

declare global {
  interface Window {
    // 클라이언트 ID나 등록한 주소가 맞지 않으면 네이버가 부르는 함수
    navermap_authFailure?: () => void;
  }
}

const NAVER_MAP_SCRIPT_URL = 'https://oapi.map.naver.com/openapi/v3/maps.js';

let naverMapScript: Promise<void> | undefined;
const failureHandlers = new Set<() => void>();

// 네이버 지도의 파일을 한 번만 불러온다. 실패하면 다음에 부를 때 다시 불러온다.
export function loadNaverMap(): Promise<void> {
  const clientId = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID;
  if (!clientId)
    return Promise.reject(new Error('네이버 지도의 클라이언트 ID가 없습니다.'));

  window.navermap_authFailure = () => {
    naverMapScript = undefined;
    for (const handleFailure of failureHandlers) handleFailure();
  };

  naverMapScript ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `${NAVER_MAP_SCRIPT_URL}?ncpKeyId=${encodeURIComponent(clientId)}&language=en`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      naverMapScript = undefined;
      reject(new Error('네이버 지도 파일을 불러오지 못했습니다.'));
    };
    document.head.append(script);
  });
  return naverMapScript;
}

// 인증 결과는 지도를 그린 뒤에 올 수도 있어 따로 알려준다. 돌려주는 함수를 부르면 그만 듣는다.
export function onNaverMapAuthFailure(handleFailure: () => void) {
  failureHandlers.add(handleFailure);
  return () => {
    failureHandlers.delete(handleFailure);
  };
}

// 지도나 표시를 치운다. 인증에 실패하면 네이버가 지도를 먼저 없애서 다시 치우려고 하면 에러가 난다.
// 그 에러로 화면이 지도를 끝없이 다시 불러오지 않게 여기에서 멈춘다.
export function removeFromNaverMap(remove: () => void) {
  try {
    remove();
  } catch {
    // 이미 없어졌으므로 할 일이 없다.
  }
}
