import type { Metadata } from 'next';
import { MyPage } from '@/features/MyPage';

export const metadata: Metadata = { title: 'My page' };

export default function MyPagePage() {
  return <MyPage />;
}
