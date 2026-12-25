import { media } from '@/styles/media';

export const DAY_FESTIVALS_ID = 'day-festivals';

// 날짜와 축제 수, 카드의 첫 줄을 합친 높이쯤
const FIRST_ROW_HEIGHT = 490;

// 날짜를 누른 뒤 그날의 축제가 보이게 화면을 내린다.
// 휴대폰에서는 화면의 맨 위에 놓고, 더 넓은 화면에서는 첫 줄이 보일 만큼만 내린다.
export function scrollToDay() {
  const section = document.getElementById(DAY_FESTIVALS_ID);
  if (!section) return;
  const { top } = section.getBoundingClientRect();
  const distance = window.matchMedia(media.tablet).matches
    ? // 낮은 화면에서도 날짜가 화면 위로 넘어가지 않게 한다.
      Math.min(top, Math.max(top + FIRST_ROW_HEIGHT - window.innerHeight, 0))
    : top;
  const isMotionReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  window.scrollBy({
    top: distance,
    behavior: isMotionReduced ? 'instant' : 'smooth',
  });
}
