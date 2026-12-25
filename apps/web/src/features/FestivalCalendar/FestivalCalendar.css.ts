import { style, styleVariants } from '@vanilla-extract/css';
import { linkButton } from '@/styles/common.css';
import { theme } from '@/styles/theme.css';

export const today = style({
  padding: theme.space[12],
  borderRadius: theme.space[8],
  background: theme.color.celadonLight,
});

export const todayDate = style({ fontSize: '14px' });

export const todayCount = style({ fontWeight: 600 });

export const calendar = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[8],
});

// 이전이나 다음이 없어도 달의 이름이 가운데에 있게 한다.
export const monthNav = style({
  display: 'grid',
  // 휴대폰에서 긴 달의 이름이 버튼과 겹치지 않게 버튼의 너비를 남긴다.
  gridTemplateColumns: 'minmax(max-content, 1fr) auto minmax(max-content, 1fr)',
  alignItems: 'center',
  gap: theme.space[8],
});

const monthLink = style([linkButton, { paddingInline: theme.space[12] }]);

export const monthLinks = styleVariants({
  Previous: [monthLink, { justifySelf: 'start' }],
  Next: [monthLink, { justifySelf: 'end' }],
});

export const monthName = style({ textAlign: 'center' });

export const todaySkeleton = style({
  height: '72px',
  borderRadius: theme.space[8],
  background: theme.color.celadonLight,
});

export const calendarSkeleton = style({
  // 다섯 주가 있는 달력과 비슷한 높이
  height: '460px',
  borderRadius: theme.space[8],
  background: theme.color.celadonLight,
});
