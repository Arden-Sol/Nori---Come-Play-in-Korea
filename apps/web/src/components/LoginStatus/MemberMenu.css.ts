import { style } from '@vanilla-extract/css';
import { theme } from '@/styles/theme.css';

export const root = style({ position: 'relative', minWidth: 0 });

export const button = style({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[8],
  minWidth: theme.size.touch,
  minHeight: theme.size.touch,
  paddingInline: theme.space[12],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
  cursor: 'pointer',
  selectors: { '&:hover': { background: theme.color.celadonLight } },
});

export const name = style({
  maxWidth: '140px',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  fontWeight: 600,
});

export const arrow = style({
  flexShrink: 0,
  width: '16px',
  height: '16px',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  selectors: { '[aria-expanded="true"] > &': { transform: 'rotate(180deg)' } },
});

export const menu = style({
  position: 'absolute',
  // 지도와 좋아요 안내보다 위에 보이게 한다.
  zIndex: 3,
  top: `calc(100% + ${theme.space[4]})`,
  right: 0,
  minWidth: '160px',
  paddingBlock: theme.space[4],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
});

export const item = style({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  minHeight: theme.size.touch,
  paddingInline: theme.space[16],
  border: 'none',
  background: 'none',
  color: theme.color.text,
  textDecoration: 'none',
  cursor: 'pointer',
  selectors: {
    '&:hover': { background: theme.color.celadonLight },
    // 메뉴의 테두리와 겹치지 않게 안쪽에 그린다.
    '&:focus-visible': { outlineOffset: '-2px' },
  },
});
