import { globalStyle, style } from '@vanilla-extract/css';
import { media } from '@/styles/media';
import { theme } from '@/styles/theme.css';

// 좁은 화면에서는 여러 줄로 놓아 모든 종류가 보이게 한다.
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

export const grid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: theme.space[12],
  '@media': {
    [media.desktop]: { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' },
  },
});

export const card = style({
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  border: `1px solid ${theme.color.border}`,
  borderRadius: theme.space[8],
});

// 탭을 바꿔 새 목록을 기다리는 동안 카드를 회색 틀로 보여준다.
// 금방 바뀔 때 깜빡이지 않게 잠깐 기다린다.
const loadingCard = `${tabs}:has([data-pending]) + ${grid} > ${card}`;
globalStyle(loadingCard, {
  background: theme.color.celadonLight,
  transition: 'background 0s 200ms',
});
globalStyle(`${loadingCard} > *`, {
  visibility: 'hidden',
  transition: 'visibility 0s 200ms',
});

export const body = style({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  gap: theme.space[4],
  padding: theme.space[12],
  paddingBottom: theme.space[4],
});

// 상세 페이지가 없어 전체 이름을 볼 곳이 없으므로 자르지 않는다.
export const name = style({
  // 한글도 단어 중간에서 줄을 바꾸지 않는다.
  wordBreak: 'keep-all',
  overflowWrap: 'anywhere',
  fontWeight: 600,
  lineHeight: 1.4,
});

export const mapLink = style({
  display: 'inline-flex',
  alignItems: 'center',
  alignSelf: 'flex-start',
  minHeight: theme.size.touch,
  // 이름의 줄 수가 달라도 한 줄에 놓인 카드의 링크 높이를 맞춘다.
  marginTop: 'auto',
  fontSize: '14px',
});

const skeleton = style({
  borderRadius: theme.space[8],
  background: theme.color.celadonLight,
});

export const tabsSkeleton = style([skeleton, { height: theme.size.touch }]);

// 사진과 글이 들어간 카드와 비슷한 높이
export const cardSkeleton = style([skeleton, { aspectRatio: '3 / 5' }]);
