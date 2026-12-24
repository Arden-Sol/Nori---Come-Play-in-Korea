import type { Metadata } from 'next';
import { Attractions } from '@/features/Attractions';

export const metadata: Metadata = { title: 'Attractions' };

export default function AttractionsPage({
  searchParams,
}: PageProps<'/attractions'>) {
  return <Attractions searchParams={searchParams} />;
}
