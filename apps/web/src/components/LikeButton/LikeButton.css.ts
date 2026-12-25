import { style } from '@vanilla-extract/css';
import { theme } from '@/styles/theme.css';

export const root = style({ position: 'relative', width: 'fit-content' });

const button = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.space[8],
  minWidth: theme.size.touch,
  minHeight: theme.size.touch,
  border: `1px solid ${theme.color.inputBorder}`,
  background: theme.color.background,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  selectors: {
    '&:hover': { background: theme.color.celadonLight },
    '&[aria-pressed="true"]': {
      borderColor: theme.color.celadonDark,
      color: theme.color.celadonDark,
    },
  },
});

export const iconButton = style([button, { borderRadius: '50%' }]);

export const countButton = style([
  button,
  {
    paddingInline: theme.space[16],
    borderRadius: theme.space[8],
    selectors: {
      '&[aria-pressed="true"]': {
        background: theme.color.celadonLight,
        fontWeight: 600,
      },
    },
  },
]);

export const heart = style({
  width: '24px',
  height: '24px',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinejoin: 'round',
  // 색뿐 아니라 모양도 바뀌게 속을 채운다.
  selectors: { '[aria-pressed="true"] > &': { fill: 'currentColor' } },
});

const notice = style({
  position: 'absolute',
  zIndex: 2,
  top: `calc(100% + ${theme.space[8]})`,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.space[8],
  width: '280px',
  maxWidth: `calc(100vw - 2 * ${theme.space[16]})`,
  padding: theme.space[16],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
});

// 카드의 버튼은 오른쪽 끝에, 상세 페이지의 버튼은 본문 쪽에 있다.
export const iconNotice = style([notice, { right: 0 }]);
export const countNotice = style([notice, { left: 0 }]);

export const closeButton = style({
  minHeight: theme.size.touch,
  paddingInline: theme.space[16],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
  cursor: 'pointer',
  selectors: { '&:hover': { background: theme.color.celadonLight } },
});
