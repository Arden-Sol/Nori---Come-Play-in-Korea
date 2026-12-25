import { style } from '@vanilla-extract/css';
import { media } from '@/styles/media';
import { theme } from '@/styles/theme.css';

export const root = style({ position: 'relative', height: '100%' });

export const like = style({
  position: 'absolute',
  top: theme.space[8],
  right: theme.space[8],
});

export const card = style({
  display: 'block',
  height: '100%',
  overflow: 'hidden',
  border: `1px solid ${theme.color.border}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
  color: theme.color.text,
  textDecoration: 'none',
});

export const body = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.space[4],
  padding: theme.space[12],
  '@media': { [media.tablet]: { padding: theme.space[16] } },
});

export const name = style({
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
  overflow: 'hidden',
  // 한글도 단어 중간에서 줄을 바꾸지 않는다.
  wordBreak: 'keep-all',
  overflowWrap: 'anywhere',
  fontWeight: 600,
  lineHeight: 1.4,
  selectors: { [`${card}:hover &`]: { textDecoration: 'underline' } },
});

const badge = style({
  paddingInline: theme.space[8],
  border: `1px solid ${theme.color.celadon}`,
  borderRadius: theme.space[4],
  fontSize: '14px',
  fontWeight: 600,
});

export const ongoing = style([badge, { background: theme.color.celadon }]);

export const ended = style([
  badge,
  {
    borderColor: theme.color.celadonLight,
    background: theme.color.celadonLight,
    color: theme.color.textSub,
  },
]);

export const upcoming = style([
  badge,
  { borderColor: theme.color.celadonDark, color: theme.color.celadonDark },
]);
