import { style } from '@vanilla-extract/css';
import { media } from '@/styles/media';
import { theme } from '@/styles/theme.css';

export const header = style({
  borderBottom: `1px solid ${theme.color.border}`,
});

export const inner = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingBlock: theme.space[8],
});

export const logo = style({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: theme.size.touch,
  minWidth: theme.size.touch,
  color: theme.color.celadonDark,
  fontSize: '24px',
  fontWeight: 700,
  textDecoration: 'none',
});

export const links = style({
  display: 'flex',
  // 마지막 링크의 글자를 내용의 오른쪽 끝에 맞춘다.
  marginRight: `calc(-1 * ${theme.space[8]})`,
  '@media': { [media.tablet]: { gap: theme.space[16] } },
});

export const link = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: theme.size.touch,
  minWidth: theme.size.touch,
  paddingInline: theme.space[8],
  color: theme.color.text,
  textDecoration: 'none',
  textUnderlineOffset: '8px',
  textDecorationThickness: '2px',
  selectors: {
    '&:hover': { color: theme.color.celadonDark },
    // 색만으로 알리지 않게 밑줄과 굵기도 바꾼다.
    '&[aria-current="page"]': {
      color: theme.color.celadonDark,
      fontWeight: 600,
      textDecorationLine: 'underline',
    },
  },
});
