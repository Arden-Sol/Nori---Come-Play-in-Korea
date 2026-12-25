import { style } from '@vanilla-extract/css';
import { media } from '@/styles/media';
import { theme } from '@/styles/theme.css';

export const frame = style({
  overflow: 'hidden',
  border: `1px solid ${theme.color.border}`,
  borderRadius: theme.space[8],
});

export const mapArea = style({
  position: 'relative',
  // 지도 안의 요소가 페이지의 다른 요소 위로 올라오지 않게 한다.
  isolation: 'isolate',
  height: '320px',
  background: theme.color.celadonLight,
  '@media': { [media.tablet]: { height: '400px' } },
});

export const map = style({
  width: '100%',
  height: '100%',
});

export const zoomButtons = style({
  position: 'absolute',
  top: theme.space[12],
  right: theme.space[12],
  zIndex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[4],
});

export const zoomButton = style({
  width: theme.size.touch,
  height: theme.size.touch,
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
  fontSize: '20px',
  lineHeight: 1,
  cursor: 'pointer',
  ':hover': { background: theme.color.celadonLight },
});

// 보이는 표시가 작아도 누르는 곳은 넓게 둔다.
const pin = style({
  // 네이버 지도가 감싸는 칸의 크기를 없애, 보이지 않는 칸이 옆의 표시를 가리지 않게 한다.
  position: 'absolute',
  display: 'flex',
  justifyContent: 'center',
  minWidth: theme.size.touch,
  minHeight: theme.size.touch,
  border: 'none',
  background: 'none',
  cursor: 'pointer',
});

const pinShape = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '50%',
  selectors: {
    // 고른 표시는 색뿐 아니라 크기도 다르게 한다.
    [`${pin}[aria-pressed="true"] > &`]: {
      transform: 'scale(1.2)',
      boxShadow: `0 0 0 3px ${theme.color.text}`,
    },
  },
});

const ITEM_PIN_TIP = '10px';

// 아이템은 끝이 뾰족한 핀이고, 끝이 장소의 위치를 가리킨다.
// 같은 자리에 근처 장소가 있어도 핀의 둥근 곳은 가려지지 않는다.
export const itemPin = style([
  pin,
  {
    transform: `translate(-50%, calc(-100% - ${ITEM_PIN_TIP}))`,
    '::after': {
      content: '',
      position: 'absolute',
      top: '100%',
      borderInline: '8px solid transparent',
      borderTop: `${ITEM_PIN_TIP} solid ${theme.color.celadonDark}`,
      // 뾰족한 끝에 걸친 근처 장소를 누를 수 있게 한다.
      pointerEvents: 'none',
    },
  },
]);

export const itemPinShape = style([
  pinShape,
  {
    width: theme.space[48],
    height: theme.space[48],
    background: theme.color.celadonDark,
    // 겹친 표시와 구분되게 둘레를 희게 남긴다.
    boxShadow: `0 0 0 2px ${theme.color.background}`,
    color: theme.color.background,
    transformOrigin: 'bottom',
  },
]);

export const itemPinIcon = style({ width: '28px', height: '28px' });

// 근처 장소는 둥근 표시이고, 가운데가 장소의 위치다.
export const placePin = style([
  pin,
  { alignItems: 'center', transform: 'translate(-50%, -50%)' },
]);

export const placePinShape = style([
  pinShape,
  {
    width: theme.space[32],
    height: theme.space[32],
    border: `2px solid ${theme.color.celadonDark}`,
    background: theme.color.background,
    color: theme.color.celadonDark,
  },
]);

export const placePinIcon = style({ width: '20px', height: '20px' });

// 한자리에 모은 장소의 수
export const pinCount = style({
  position: 'absolute',
  top: 0,
  right: 0,
  minWidth: '20px',
  paddingInline: theme.space[4],
  borderRadius: '10px',
  background: theme.color.celadonDark,
  color: theme.color.background,
  fontSize: '14px',
  fontWeight: 600,
  lineHeight: '20px',
});

export const selected = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  columnGap: theme.space[16],
  paddingInline: theme.space[12],
  paddingBlock: theme.space[8],
  borderTop: `1px solid ${theme.color.border}`,
});

export const selectedName = style({
  // 한글도 단어 중간에서 줄을 바꾸지 않는다.
  wordBreak: 'keep-all',
  overflowWrap: 'anywhere',
  fontWeight: 600,
});
