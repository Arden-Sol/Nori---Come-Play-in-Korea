// 한국 날짜를 YYYY-MM-DD로 돌려준다.
export function koreanDate(at = new Date()): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(
    at,
  );
}
