import { style } from '@vanilla-extract/css';
import { theme } from '@/styles/theme.css';

export const notFound = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.space[8],
  paddingBlock: theme.space[48],
});

export const homeLink = style({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: theme.size.touch,
});
