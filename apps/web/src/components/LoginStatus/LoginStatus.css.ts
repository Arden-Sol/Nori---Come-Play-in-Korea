import { style } from '@vanilla-extract/css';
import { media } from '@/styles/media';
import { theme } from '@/styles/theme.css';

export const status = style({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[8],
  // 확인이 끝나 버튼이 나타나도 아래의 내용이 밀리지 않게 한다.
  minHeight: theme.size.touch,
  minWidth: 0,
  marginLeft: 'auto',
  '@media': { [media.tablet]: { order: 1 } },
});

export const name = style({
  maxWidth: '140px',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  fontWeight: 600,
});

export const button = style({
  minHeight: theme.size.touch,
  paddingInline: theme.space[12],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
});

// 메뉴 아래의 한 줄을 모두 쓴다.
export const message = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: theme.space[12],
  order: 2,
  width: '100%',
  paddingBlock: theme.space[8],
});

export const error = style({ color: theme.color.error });

export const address = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  maxWidth: theme.size.reading,
});

export const addressInput = style({
  minHeight: theme.size.touch,
  paddingInline: theme.space[12],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
});
