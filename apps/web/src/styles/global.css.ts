import { globalStyle } from '@vanilla-extract/css';
import { theme } from './theme.css';

globalStyle('*, *::before, *::after', { boxSizing: 'border-box' });

globalStyle('*', { margin: 0, padding: 0 });

globalStyle('html', { colorScheme: 'light' });

globalStyle('body', {
  minHeight: '100dvh',
  display: 'flex',
  flexDirection: 'column',
  background: theme.color.background,
  color: theme.color.text,
  fontFamily: theme.font.body,
  fontSize: '16px',
  lineHeight: 1.6,
});

globalStyle('main', { flex: 1 });

globalStyle('ul, ol', { listStyle: 'none' });

globalStyle('img', { display: 'block', maxWidth: '100%' });

globalStyle('button, input, select', { font: 'inherit', color: 'inherit' });

globalStyle('a', { color: theme.color.celadonDark });

globalStyle(':focus-visible', {
  outline: `2px solid ${theme.color.celadonDark}`,
  outlineOffset: '2px',
});
