import { style } from '@vanilla-extract/css';
import { media } from '@/styles/media';
import { theme } from '@/styles/theme.css';

export const frame = style({
  position: 'relative',
  // 지도 안의 요소가 페이지의 다른 요소 위로 올라오지 않게 한다.
  isolation: 'isolate',
  overflow: 'hidden',
  height: '320px',
  border: `1px solid ${theme.color.border}`,
  borderRadius: theme.space[8],
  background: theme.color.celadonLight,
  '@media': { [media.tablet]: { height: '400px' } },
});

export const map = style({ width: '100%', height: '100%' });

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

// 표시의 가운데가 장소의 위치에 오게 한다.
export const itemPin = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: theme.space[48],
  height: theme.space[48],
  border: `3px solid ${theme.color.background}`,
  borderRadius: '50%',
  background: theme.color.celadonDark,
  boxShadow: `0 0 0 2px ${theme.color.celadonDark}`,
  color: theme.color.background,
  transform: 'translate(-50%, -50%)',
});

export const itemPinIcon = style({ width: '28px', height: '28px' });
