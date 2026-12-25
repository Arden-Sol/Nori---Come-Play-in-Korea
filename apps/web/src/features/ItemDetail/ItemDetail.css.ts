import { style } from '@vanilla-extract/css';
import { media } from '@/styles/media';
import { theme } from '@/styles/theme.css';

// 글을 읽기 쉬운 너비까지만 넓히고 가운데에 둔다.
export const article = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[32],
  width: '100%',
  maxWidth: theme.size.reading,
  marginInline: 'auto',
});

export const header = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[8],
  overflowWrap: 'anywhere',
  // 한글도 단어 중간에서 줄을 바꾸지 않는다.
  wordBreak: 'keep-all',
});

// 이름이 길면 좋아요 버튼이 아래 줄로 내려간다.
export const titleRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: theme.space[16],
  rowGap: theme.space[8],
});

export const photos = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[8],
});

export const section = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[12],
});

export const text = style({
  // 저장된 글의 줄바꿈을 그대로 보여준다.
  whiteSpace: 'pre-line',
  overflowWrap: 'anywhere',
});

export const info = style({
  borderTop: `1px solid ${theme.color.border}`,
});

export const infoRow = style({
  display: 'grid',
  gap: theme.space[4],
  paddingBlock: theme.space[12],
  borderBottom: `1px solid ${theme.color.border}`,
  '@media': {
    [media.tablet]: {
      gridTemplateColumns: '120px minmax(0, 1fr)',
      // 누르는 곳을 넓힌 링크가 있어도 항목 이름과 글의 높이를 맞춘다.
      alignItems: 'baseline',
      gap: theme.space[16],
    },
  },
});

export const infoLabel = style({ fontWeight: 600 });

// 자리가 있으면 길찾기 버튼을 주소 옆에, 없으면 아래에 둔다.
export const address = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: theme.space[16],
  rowGap: theme.space[8],
  overflowWrap: 'anywhere',
});

export const externalLink = style({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: theme.size.touch,
  // 누르는 곳은 넓히되 다른 항목과 줄을 맞춘다.
  marginBlock: `calc(-1 * ${theme.space[8]})`,
});

export const morePhotos = style({
  display: 'grid',
  gap: theme.space[12],
  '@media': {
    [media.tablet]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  },
});

const skeleton = style({
  borderRadius: theme.space[8],
  background: theme.color.celadonLight,
});

export const titleSkeleton = style([skeleton, { height: theme.space[48] }]);

export const photoSkeleton = style([skeleton, { aspectRatio: '4 / 3' }]);

export const textSkeleton = style([skeleton, { height: '160px' }]);
