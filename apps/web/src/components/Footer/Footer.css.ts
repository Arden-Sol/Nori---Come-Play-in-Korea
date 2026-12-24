import { style } from '@vanilla-extract/css';
import { theme } from '@/styles/theme.css';

export const footer = style({
  marginTop: theme.space[48],
  paddingBlock: theme.space[24],
  borderTop: `1px solid ${theme.color.border}`,
});
