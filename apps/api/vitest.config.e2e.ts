import { defineConfig } from 'vitest/config';
import { srcAlias } from './vitest.config.js';

export default defineConfig({
  resolve: { alias: srcAlias },
  test: {
    globals: true,
    root: './',
    include: ['test/e2e/**/*.test.ts'],
  },
});
