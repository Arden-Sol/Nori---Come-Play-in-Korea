import { style } from '@vanilla-extract/css';
import { theme } from '@/styles/theme.css';

export const frame = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.space[4],
  width: '100%',
  aspectRatio: '4 / 3',
  overflow: 'hidden',
  background: theme.color.celadonLight,
  color: theme.color.celadonDark,
});

export const photo = style({
  width: '100%',
  height: '100%',
  // 사진을 자르지 않고 전체를 보여준다.
  objectFit: 'contain',
});

export const icon = style({ width: '48px', height: '48px' });

export const noPhoto = style({ fontSize: '14px' });
