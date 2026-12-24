import { style } from '@vanilla-extract/css';
import { theme } from '@/styles/theme.css';

export const list = style({ borderTop: `1px solid ${theme.color.border}` });

export const item = style({
  paddingBlock: theme.space[16],
  borderBottom: `1px solid ${theme.color.border}`,
});

export const comment = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[4],
});

export const author = style({ fontWeight: 600, overflowWrap: 'anywhere' });

export const stars = style({ color: theme.color.celadonDark });

export const moreButton = style({
  alignSelf: 'flex-start',
  minHeight: theme.size.touch,
  paddingInline: theme.space[24],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
  cursor: 'pointer',
  selectors: {
    '&:hover': { background: theme.color.celadonLight },
    '&[aria-disabled="true"]': { cursor: 'default' },
  },
});

export const error = style({ color: theme.color.error });

export const skeleton = style({
  height: '160px',
  borderRadius: theme.space[8],
  background: theme.color.celadonLight,
});
