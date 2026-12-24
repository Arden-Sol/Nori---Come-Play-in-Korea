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

export const subText = style({
  color: theme.color.textSub,
  fontSize: '14px',
});
