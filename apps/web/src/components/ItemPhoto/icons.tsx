import type { ItemType, NearbyPlaceType } from '@/gql/graphql';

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
function FestivalIcon({ className }: IconProps) {
  return (
    <svg {...common} className={className}>
      <path d="M2 7c6 4 14 4 20 0" />
      <path d="M4 8.2l1.2 6.8 3.6-5.2M9.8 9.9L12 17l2.2-7.1M20 8.2L18.8 15l-3.6-5.2" />
    </svg>
  );
}

// 관광지: 기와지붕 건물
function AttractionIcon({ className }: IconProps) {
  return (
    <svg {...common} className={className}>
      <path d="M2 10c3 0 5-2 6-5h8c1 3 3 5 6 5z" />
      <path d="M5 10v9M19 10v9M10 19v-5h4v5M3 19h18" />
    </svg>
  );
}

// 음식점: 포크와 나이프
function RestaurantIcon({ className }: IconProps) {
  return (
    <svg {...common} className={className}>
      <path d="M5 3v5a3 3 0 0 0 6 0V3M8 3v18" />
      <path d="M18 14V3c-2.5 1.5-4 5-4 11zM18 14v7" />
    </svg>
  );
}

// 쇼핑: 쇼핑백
function ShoppingIcon({ className }: IconProps) {
  return (
    <svg {...common} className={className}>
      <path d="M5 8h14l1 13H4z" />
      <path d="M8.5 11V7a3.5 3.5 0 0 1 7 0v4" />
    </svg>
  );
}

// 숙박: 침대
function AccommodationIcon({ className }: IconProps) {
  return (
    <svg {...common} className={className}>
      <path d="M3 5v14M3 16h18M21 19v-6a3 3 0 0 0-3-3h-7v6" />
      <circle cx="7" cy="11.5" r="2" />
    </svg>
  );
}

// 문화시설: 팔레트
function CultureIcon({ className }: IconProps) {
  return (
    <svg {...common} className={className}>
      <path d="M12 3a9 9 0 0 0 0 18c1.5 0 2.2-1 1.8-2.2-.5-1.5.4-2.8 2-2.8H18c1.8 0 3-1.4 3-3.5C21 7 17 3 12 3z" />
      <circle cx="7.5" cy="11.5" r="1" />
      <circle cx="10.5" cy="7.5" r="1" />
      <circle cx="15.5" cy="8.5" r="1" />
    </svg>
  );
}

// 레포츠: 자전거
function LeisureIcon({ className }: IconProps) {
  return (
    <svg {...common} className={className}>
      <circle cx="5.5" cy="16.5" r="3.5" />
      <circle cx="18.5" cy="16.5" r="3.5" />
      <path d="M5.5 16.5L9 9.5h7l-4 7zM18.5 16.5L15 6h2.5M7.5 7h3L12 16.5" />
    </svg>
  );
}

export const ICONS: Record<
  ItemType | NearbyPlaceType,
  (props: IconProps) => React.ReactElement
> = {
  FESTIVAL: FestivalIcon,
  ATTRACTION: AttractionIcon,
  RESTAURANT: RestaurantIcon,
  SHOPPING: ShoppingIcon,
  ACCOMMODATION: AccommodationIcon,
  CULTURE: CultureIcon,
  LEISURE: LeisureIcon,
};
