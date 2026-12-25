import { style } from '@vanilla-extract/css';
import { theme } from '@/styles/theme.css';

export const deletedNotice = style({
  padding: theme.space[16],
  borderRadius: theme.space[8],
  background: theme.color.celadonLight,
});

export const section = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[8],
  selectors: { '& + &': { marginTop: theme.space[24] } },
});

export const sectionHeader = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  columnGap: theme.space[16],
});

export const link = style({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: theme.size.touch,
});
