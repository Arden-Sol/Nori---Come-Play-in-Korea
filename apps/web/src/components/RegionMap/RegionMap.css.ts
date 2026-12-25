import { style } from '@vanilla-extract/css';
import { media } from '@/styles/media';
import { theme } from '@/styles/theme.css';

// 고르는 칸의 오른쪽 아래에 띄운다. 칸 바로 아래는 펼친 메뉴가 가린다.
export const regionMap = style({
  display: 'none',
  position: 'absolute',
  top: `calc(100% + ${theme.space[8]})`,
  left: `calc(100% + ${theme.space[12]})`,
  zIndex: 1,
  // 휴대폰에서는 오른쪽 칸의 너비에 맞춘다.
  width: '100%',
  padding: theme.space[8],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
  boxShadow: `0 4px 16px ${theme.color.border}`,
  textAlign: 'center',
  selectors: { 'select:focus ~ &': { display: 'block' } },
  '@media': { [media.tablet]: { width: '180px' } },
});

export const map = style({
  display: 'block',
  width: '100%',
  aspectRatio: '1200 / 1560',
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
