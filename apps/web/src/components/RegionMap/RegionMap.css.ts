import { style } from '@vanilla-extract/css';
import { media } from '@/styles/media';
import { theme } from '@/styles/theme.css';

export const regionMap = style({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[8],
});

export const map = style({
  flexShrink: 0,
  width: '140px',
  aspectRatio: '1200 / 1560',
  pointerEvents: 'none',
  '@media': {
    // 필터의 높이와 같아서 지도가 나와도 목록이 밀리지 않는다.
    [media.desktop]: { width: '160px' },
  },
});

// 선의 굵기는 그림 파일의 단위를 따른다.
const outline = style({ stroke: theme.color.background, strokeWidth: 4 });

export const regions = style([outline, { fill: theme.color.border }]);

export const selected = style([outline, { fill: theme.color.celadonDark }]);

export const inset = style({
  fill: 'none',
  stroke: theme.color.inputBorder,
  strokeWidth: 4,
});

export const pin = style({
  fill: theme.color.text,
  stroke: theme.color.background,
  strokeWidth: 8,
});

export const name = style({ fontSize: '14px', fontWeight: 600 });
