// 네이버, 카카오톡, 인스타그램, 페이스북, 라인, Google 앱과 Android의 웹뷰
const IN_APP_BROWSER =
  /NAVER\(inapp|KAKAOTALK|Instagram|FBAN|FBAV|FB_IAB|\bLine\/|\bGSA\/|; wv\)/i;

// 앱 안의 화면인지 브라우저가 보내는 이름으로 구분한다. Google은 앱 안의 화면에서 로그인을 막는다.
// 공식으로 정해진 방법이 아니므로 목록에 없는 앱은 찾지 못한다.
export function isInAppBrowser(userAgent: string): boolean {
  return IN_APP_BROWSER.test(userAgent);
}
