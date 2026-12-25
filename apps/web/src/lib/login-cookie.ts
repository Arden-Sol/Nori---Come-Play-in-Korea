import { cookies } from 'next/headers';

// API의 auth/session-cookie.ts와 같은 이름
const SESSION_COOKIE = 'nori_session';

// 서버에서 화면을 만들 때는 브라우저의 쿠키가 저절로 가지 않는다.
// 회원에 따라 달라지는 값(isLiked)을 받는 요청에 로그인 쿠키만 골라 넣는다.
export async function loginCookieHeader(): Promise<Record<string, string>> {
  const session = (await cookies()).get(SESSION_COOKIE);
  return session ? { cookie: `${session.name}=${session.value}` } : {};
}
