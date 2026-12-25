import type { Metadata } from 'next';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import '@/styles/global.css';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { LikesProvider } from '@/providers/LikesProvider';
import { LoginProvider } from '@/providers/LoginProvider';

export const metadata: Metadata = {
  title: { default: 'Nori', template: '%s | Nori' },
  description:
    'A festival and event guide website for foreign tourists in Korea',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body>
        <LikesProvider>
          <LoginProvider>
            <Header />
            <main>{children}</main>
            <Footer />
          </LoginProvider>
        </LikesProvider>
      </body>
    </html>
  );
}
