import { style } from '@vanilla-extract/css';
import { media } from '@/styles/media';
import { theme } from '@/styles/theme.css';

export const filters = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[12],
});

export const search = style({
  display: 'flex',
  alignItems: 'flex-end',
  gap: theme.space[8],
  maxWidth: theme.size.reading,
});

export const searchField = style({ flex: 1, minWidth: 0 });

export const fields = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: theme.space[12],
  '@media': {
    [media.tablet]: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
    [media.desktop]: { gridTemplateColumns: 'repeat(5, minmax(0, 1fr))' },
  },
});

export const label = style({
  display: 'block',
  marginBottom: theme.space[4],
  fontSize: '14px',
  fontWeight: 600,
});

export const control = style({
  display: 'block',
  width: '100%',
  minWidth: 0,
  height: theme.size.touch,
  paddingInline: theme.space[12],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
  selectors: {
    '&[aria-invalid="true"]': { borderColor: theme.color.error },
  },
});

export const clear = style({
  alignSelf: 'flex-start',
  minHeight: theme.size.touch,
  paddingInline: theme.space[16],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
  color: theme.color.celadonDark,
  fontWeight: 600,
  cursor: 'pointer',
  selectors: { '&:hover': { background: theme.color.celadonLight } },
});

export const error = style({ color: theme.color.error, fontSize: '14px' });

export const skeleton = style({
  // 이름과 입력하는 칸을 합친 높이
  height: '70px',
  borderRadius: theme.space[8],
  background: theme.color.celadonLight,
});
