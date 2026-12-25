import { style } from '@vanilla-extract/css';
import { theme } from '@/styles/theme.css';

export const section = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[8],
  paddingTop: theme.space[24],
  borderTop: `1px solid ${theme.color.border}`,
});

// 축제 수와 목록으로 가는 링크. 불러오는 동안에도 같은 높이를 남긴다.
export const summary = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  columnGap: theme.space[16],
  minHeight: theme.size.touch,
});
