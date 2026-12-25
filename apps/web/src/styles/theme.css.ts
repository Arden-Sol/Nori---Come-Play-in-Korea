import { createGlobalTheme } from '@vanilla-extract/css';

// 값의 뜻과 쓰는 곳은 docs/ui-design.md를 따른다.
export const theme = createGlobalTheme(':root', {
  color: {
    // 위에 놓는 글자는 흰색이 아니라 text로 한다.
    celadon: '#8DB5A5',
    celadonDark: '#3B6F62',
    celadonMedium: '#BAD3C9',
    celadonLight: '#E6F0EC',
    background: '#FFFFFF',
    text: '#1E2926',
    textSub: '#586762',
    border: '#D5E1DC',
    inputBorder: '#7A8C86',
    error: '#B3261E',
  },
  font: {
    body: "'Pretendard Variable', Pretendard, system-ui, sans-serif",
  },
  space: {
    4: '4px',
    8: '8px',
    12: '12px',
    16: '16px',
    24: '24px',
    32: '32px',
    48: '48px',
  },
  size: {
    content: '1200px',
    reading: '720px',
    // 손가락으로 누르는 곳의 가장 작은 크기
    touch: '44px',
  },
});
