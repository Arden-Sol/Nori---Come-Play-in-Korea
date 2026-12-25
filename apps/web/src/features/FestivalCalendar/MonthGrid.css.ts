import { globalStyle, style, styleVariants } from '@vanilla-extract/css';
import { media } from '@/styles/media';
import { theme } from '@/styles/theme.css';

export const grid = style({
  width: '100%',
  tableLayout: 'fixed',
  borderCollapse: 'separate',
  borderSpacing: '2px',
  // 다른 달을 기다리는 동안 앞의 달을 흐리게 한다.
  selectors: { 'section:has([data-pending]) &': { opacity: 0.4 } },
});

globalStyle(`${grid} th, ${grid} td`, { padding: 0 });

export const weekday = style({
  paddingBlock: theme.space[4],
  color: theme.color.textSub,
  fontSize: '14px',
  fontWeight: 400,
});

const day = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  minHeight: '64px',
  paddingBlock: theme.space[4],
  borderRadius: theme.space[8],
  lineHeight: 1.6,
  '@media': {
    [media.tablet]: {
      alignItems: 'flex-start',
      minHeight: '80px',
      padding: theme.space[8],
    },
  },
});

export const emptyDay = style([day, { color: theme.color.textSub }]);

const festivalDay = style([
  day,
  {
    color: theme.color.text,
    textDecoration: 'none',
    selectors: {
      '&:hover': { textDecoration: 'underline' },
      // 색만으로 알리지 않게 테두리와 밑줄로 알린다.
      '&[aria-current="true"]': {
        boxShadow: `inset 0 0 0 2px ${theme.color.celadonDark}`,
        textDecoration: 'underline',
        textUnderlineOffset: '4px',
      },
    },
  },
]);

// 축제가 많은 날일수록 진하다.
export const days = styleVariants({
  few: [festivalDay, { background: theme.color.celadonLight }],
  some: [festivalDay, { background: theme.color.celadonMedium }],
  many: [festivalDay, { background: theme.color.celadon }],
});

export const date = style({
  display: 'flex',
  gap: theme.space[4],
  fontSize: '14px',
});

// 휴대폰의 좁은 칸에서는 오늘의 숫자 대신 Today만 보여준다.
export const todayNumber = style({
  display: 'none',
  '@media': { [media.tablet]: { display: 'inline' } },
});

export const today = style({ fontWeight: 600 });

export const count = style({ fontWeight: 600 });

export const unit = style({
  display: 'none',
  fontSize: '14px',
  fontWeight: 400,
  '@media': { [media.tablet]: { display: 'inline' } },
});
