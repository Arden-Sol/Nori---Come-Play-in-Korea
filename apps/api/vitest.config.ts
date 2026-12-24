import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

process.loadEnvFile('./env/.env.test');

const src = fileURLToPath(new URL('./src/', import.meta.url));

// package.json의 imports는 빌드 결과(dist)를 가리킨다.
// 테스트는 빌드하지 않아도 지금의 소스를 읽게 한다.
export const srcAlias = [
  { find: /^#src\/(.*)\.js$/, replacement: `${src}$1.ts` },
  { find: /^#prisma\/(.*)\.js$/, replacement: `${src}prisma/$1.ts` },
  { find: '#config', replacement: `${src}config/index.ts` },
  {
    find: /^#(constants|errors|filters|guards)$/,
    replacement: `${src}common/$1/index.ts`,
  },
];

export default defineConfig({
  resolve: { alias: srcAlias },
  test: {
    globals: true,
    root: './',
    include: ['test/unit/**/*.test.ts', 'test/integration/**/*.test.ts'],
    // 통합 테스트는 같은 DB를 쓰므로 파일을 차례로 실행한다.
    fileParallelism: false,
  },
});
