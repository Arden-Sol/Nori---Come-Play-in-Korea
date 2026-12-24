import { style } from '@vanilla-extract/css';
import { theme } from '@/styles/theme.css';

export const retry = style({
  minHeight: theme.size.touch,
  paddingInline: theme.space[24],
  border: 'none',
  borderRadius: theme.space[8],
  background: theme.color.celadon,
  fontWeight: 600,
  cursor: 'pointer',
});
