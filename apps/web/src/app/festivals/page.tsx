import type { Metadata } from 'next';
import { Festivals } from '@/features/Festivals';

export const metadata: Metadata = { title: 'Festivals' };

export default function FestivalsPage({
  searchParams,
}: PageProps<'/festivals'>) {
  return <Festivals searchParams={searchParams} />;
}
