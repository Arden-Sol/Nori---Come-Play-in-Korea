import { style } from '@vanilla-extract/css';
import { media } from '@/styles/media';
import { theme } from '@/styles/theme.css';

// 고른 지역의 지도를 휴대폰에서는 필터 아래에, PC에서는 오른쪽에 둔다.
export const layout = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[16],
  '@media': {
    [media.desktop]: { flexDirection: 'row', gap: theme.space[24] },
  },
});

export const filters = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[12],
  '@media': {
    [media.desktop]: { flexShrink: 0, width: theme.size.reading },
  },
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
  maxWidth: theme.size.reading,
  '@media': {
    [media.tablet]: { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' },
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

export const buttons = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.space[8],
  // 버튼이 없으면 빈 줄의 간격도 남기지 않는다.
  selectors: { '&:empty': { display: 'none' } },
});

export const button = style({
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

export const buttonSkeleton = style([
  skeleton,
  { width: '130px', height: theme.size.touch },
]);
