type IconProps = { className?: string };

const common = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

// 축제: 줄에 매단 깃발 장식
export function FestivalIcon({ className }: IconProps) {
  return (
    <svg {...common} className={className}>
      <path d="M2 7c6 4 14 4 20 0" />
      <path d="M4 8.2l1.2 6.8 3.6-5.2M9.8 9.9L12 17l2.2-7.1M20 8.2L18.8 15l-3.6-5.2" />
    </svg>
  );
}

// 관광지: 기와지붕 건물
export function AttractionIcon({ className }: IconProps) {
  return (
    <svg {...common} className={className}>
      <path d="M2 10c3 0 5-2 6-5h8c1 3 3 5 6 5z" />
      <path d="M5 10v9M19 10v9M10 19v-5h4v5M3 19h18" />
    </svg>
  );
}
