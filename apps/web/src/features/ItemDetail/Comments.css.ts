import { style } from '@vanilla-extract/css';
import { theme } from '@/styles/theme.css';

export const list = style({ borderTop: `1px solid ${theme.color.border}` });

export const item = style({
  paddingBlock: theme.space[16],
  borderBottom: `1px solid ${theme.color.border}`,
});

export const comment = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[4],
});

export const author = style({ fontWeight: 600, overflowWrap: 'anywhere' });

export const stars = style({ color: theme.color.celadonDark });

export const message = style({
  // 비어 있어도 화면을 읽어주는 프로그램이 알 수 있게 두되, 자리는 차지하지 않는다.
  selectors: { '&:empty': { position: 'absolute' } },
});

export const login = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[8],
});

// 자신의 댓글과 쓰는 칸
export const mine = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[12],
  padding: theme.space[16],
  border: `1px solid ${theme.color.border}`,
  borderRadius: theme.space[8],
});

export const subtitle = style({ fontSize: '16px', fontWeight: 700 });

export const field = style({ minWidth: 0, border: 'none' });

export const label = style({
  display: 'block',
  marginBottom: theme.space[4],
  fontSize: '14px',
  fontWeight: 600,
});

export const ratings = style({ display: 'flex', gap: theme.space[8] });

export const rating = style({
  position: 'relative',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.space[4],
  flex: 1,
  maxWidth: '64px',
  minWidth: theme.size.touch,
  minHeight: theme.size.touch,
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  cursor: 'pointer',
  selectors: {
    '&:hover': { background: theme.color.celadonLight },
    // 색만으로 알리지 않게 테두리와 굵기도 바꾼다.
    '&:has(:checked)': {
      borderColor: theme.color.celadonDark,
      boxShadow: `inset 0 0 0 1px ${theme.color.celadonDark}`,
      background: theme.color.celadonLight,
      fontWeight: 700,
    },
    // 고르는 동그라미를 숨겼으므로 키보드의 위치를 테두리로 보여준다.
    '&:has(:focus-visible)': {
      outline: `2px solid ${theme.color.celadonDark}`,
      outlineOffset: '2px',
    },
  },
});

export const textarea = style({
  display: 'block',
  width: '100%',
  padding: theme.space[12],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
  color: 'inherit',
  font: 'inherit',
  resize: 'vertical',
  selectors: {
    '&[aria-invalid="true"]': { borderColor: theme.color.error },
  },
});

export const buttons = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.space[8],
});

export const button = style({
  alignSelf: 'flex-start',
  minHeight: theme.size.touch,
  paddingInline: theme.space[24],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
  cursor: 'pointer',
  selectors: {
    '&:hover': { background: theme.color.celadonLight },
    '&[aria-disabled="true"]': { cursor: 'default' },
  },
});

export const deleteButton = style({
  borderColor: theme.color.error,
  color: theme.color.error,
});

export const error = style({ color: theme.color.error });

export const skeleton = style({
  height: '160px',
  borderRadius: theme.space[8],
  background: theme.color.celadonLight,
});
