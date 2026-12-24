import type { NextConfig } from 'next';
import { createVanillaExtractPlugin } from '@vanilla-extract/next-plugin';
import { fileURLToPath } from 'node:url';

const withVanillaExtract = createVanillaExtractPlugin({
  unstable_turbopack: { mode: 'auto' },
});

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  experimental: {
    useTypeScriptCli: true,
  },
  // Google 버튼은 http://localhost에서 이 설정이 있어야 접속한 주소를 확인할 수 있다.
  headers: async () =>
    process.env.NODE_ENV === 'development'
      ? [
          {
            source: '/:path*',
            headers: [
              { key: 'Referrer-Policy', value: 'no-referrer-when-downgrade' },
            ],
          },
        ]
      : [],
  output: 'standalone',
  outputFileTracingRoot: fileURLToPath(new URL('../..', import.meta.url)),
};

export default withVanillaExtract(nextConfig);
