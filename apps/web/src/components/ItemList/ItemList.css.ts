import { style } from '@vanilla-extract/css';
import { theme } from '@/styles/theme.css';

export const countSkeleton = style({
  // 건수를 적는 한 줄의 높이
  height: '26px',
  width: '120px',
  borderRadius: theme.space[4],
  background: theme.color.celadonLight,
});
