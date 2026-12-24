import { style } from '@vanilla-extract/css';
import { media } from '@/styles/media';
import { theme } from '@/styles/theme.css';

export const grid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: theme.space[12],
  '@media': {
    [media.tablet]: { gap: theme.space[24] },
    [media.desktop]: { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' },
  },
});

export const skeleton = style({
  // 사진과 글이 들어간 카드와 비슷한 높이
  aspectRatio: '4 / 5',
  borderRadius: theme.space[8],
  background: theme.color.celadonLight,
});
