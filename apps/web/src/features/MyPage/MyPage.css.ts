import { style } from '@vanilla-extract/css';
import { theme } from '@/styles/theme.css';

export const myName = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[8],
});

export const message = style({
  // 비어 있어도 화면을 읽어주는 프로그램이 알 수 있게 두되, 자리는 차지하지 않는다.
  selectors: { '&:empty': { position: 'absolute' } },
});

export const nameRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: theme.space[16],
  rowGap: theme.space[8],
});

export const name = style({
  fontSize: '20px',
  fontWeight: 600,
  overflowWrap: 'anywhere',
});

export const form = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[12],
  maxWidth: '480px',
});

export const label = style({
  display: 'block',
  marginBottom: theme.space[4],
  fontSize: '14px',
  fontWeight: 600,
});

export const input = style({
  width: '100%',
  minHeight: theme.size.touch,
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
});

export const button = style({
  minHeight: theme.size.touch,
  paddingInline: theme.space[24],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  background: theme.color.background,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  selectors: { '&:hover': { background: theme.color.celadonLight } },
});

export const error = style({ color: theme.color.error });

export const section = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[16],
});

export const skeleton = style({
  height: theme.size.touch,
  maxWidth: '240px',
  borderRadius: theme.space[8],
  background: theme.color.celadonLight,
});
