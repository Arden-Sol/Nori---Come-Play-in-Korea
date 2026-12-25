import { style } from '@vanilla-extract/css';
import { media } from './media';
import { theme } from './theme.css';

// 내용을 가운데에 두고 양옆 여백을 준다.
export const container = style({
  width: '100%',
  maxWidth: `calc(${theme.size.content} + 2 * ${theme.space[16]})`,
  marginInline: 'auto',
  paddingInline: theme.space[16],
});

export const pageTitle = style({
  fontSize: '24px',
  fontWeight: 700,
  lineHeight: 1.3,
  '@media': { [media.desktop]: { fontSize: '32px' } },
});

// 페이지 제목과 그 옆의 링크
export const pageHeader = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[8],
});

export const sectionTitle = style({
  fontSize: '20px',
  fontWeight: 700,
  lineHeight: 1.4,
});

export const subText = style({
  color: theme.color.textSub,
  fontSize: '14px',
});

// 페이지의 내용 전체를 감싸고, 제목과 구역 사이를 띄운다.
export const pageLayout = style([
  container,
  {
    display: 'flex',
    flexDirection: 'column',
    gap: theme.space[24],
    paddingBlock: theme.space[24],
    '@media': { [media.desktop]: { paddingBlock: theme.space[48] } },
  },
]);

// 화면마다 가장 중요한 버튼 하나에만 쓴다.
export const primaryButton = style({
  minHeight: theme.size.touch,
  paddingInline: theme.space[24],
  border: 'none',
  borderRadius: theme.space[8],
  background: theme.color.celadon,
  fontWeight: 600,
  cursor: 'pointer',
});

// 다른 화면으로 가는, 버튼 모양의 링크
export const linkButton = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: theme.size.touch,
  minHeight: theme.size.touch,
  paddingInline: theme.space[16],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  color: theme.color.celadonDark,
  fontWeight: 600,
  textDecoration: 'none',
  selectors: { '&:hover': { background: theme.color.celadonLight } },
});

// 결과 없음과 에러의 안내
export const notice = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.space[8],
  paddingBlock: theme.space[24],
});

export const noticeLink = style({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: theme.size.touch,
});

// 주소가 바뀌는 탭. 좁은 화면에서는 여러 줄로 놓아 모두 보이게 한다.
export const tabs = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.space[8],
});

export const tab = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: theme.size.touch,
  minHeight: theme.size.touch,
  paddingInline: theme.space[12],
  border: `1px solid ${theme.color.inputBorder}`,
  borderRadius: theme.space[8],
  color: theme.color.text,
  textDecoration: 'none',
  selectors: {
    '&:hover': { background: theme.color.celadonLight },
    // 색만으로 알리지 않게 테두리와 밑줄도 바꾼다.
    '&[aria-current="true"]': {
      borderColor: theme.color.celadonDark,
      boxShadow: `inset 0 0 0 1px ${theme.color.celadonDark}`,
      background: theme.color.celadonLight,
      color: theme.color.celadonDark,
      textDecoration: 'underline',
      textUnderlineOffset: '4px',
    },
  },
});

// 화면에는 보이지 않지만 화면을 읽어주는 프로그램은 읽는다.
export const visuallyHidden = style({
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
});
