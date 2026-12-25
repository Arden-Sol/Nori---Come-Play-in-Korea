import { style } from '@vanilla-extract/css';
import { theme } from '@/styles/theme.css';

export const directions = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
});

export const button = style({
  minHeight: theme.size.touch,
  paddingInline: theme.space[12],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
  color: theme.color.celadonDark,
  fontSize: '14px',
  fontWeight: 600,
  cursor: 'pointer',
  selectors: {
    '&:hover': { background: theme.color.celadonLight },
    '&[aria-disabled="true"]': { cursor: 'progress' },
  },
});

export const fallback = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  paddingTop: theme.space[8],
  fontSize: '14px',
});

export const link = style({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: theme.size.touch,
});
