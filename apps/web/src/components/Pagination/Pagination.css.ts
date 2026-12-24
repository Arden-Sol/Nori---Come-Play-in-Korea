import { style } from '@vanilla-extract/css';
import { media } from '@/styles/media';
import { theme } from '@/styles/theme.css';

// 휴대폰에서는 번호를 윗줄에, 이전과 다음을 아랫줄의 양 끝에 둔다.
export const pagination = style({
  display: 'grid',
  gridTemplateAreas: '"numbers numbers" "previous next"',
  justifyContent: 'center',
  gap: theme.space[8],
  '@media': {
    [media.tablet]: { gridTemplateAreas: '"previous numbers next"' },
  },
});

export const numbers = style({
  gridArea: 'numbers',
  display: 'flex',
  justifyContent: 'center',
});

export const number = style({ display: 'flex', alignItems: 'center' });

export const gap = style({
  width: theme.space[24],
  textAlign: 'center',
  color: theme.color.textSub,
});

export const link = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: theme.size.touch,
  minHeight: theme.size.touch,
  paddingInline: theme.space[8],
  border: '1px solid transparent',
  borderRadius: theme.space[8],
  textDecoration: 'none',
  selectors: {
    '&:hover': { background: theme.color.celadonLight },
    // 색만으로 알리지 않게 테두리와 굵기도 바꾼다.
    '&[aria-current="page"]': {
      borderColor: theme.color.celadonDark,
      fontWeight: 700,
    },
  },
});

export const previous = style({ gridArea: 'previous', justifySelf: 'start' });

export const next = style({ gridArea: 'next', justifySelf: 'end' });
