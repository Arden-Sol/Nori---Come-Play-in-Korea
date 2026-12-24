import { ItemDetail, itemDetailMetadata } from '@/features/ItemDetail';

export function generateMetadata({ params }: PageProps<'/items/[id]'>) {
  return itemDetailMetadata(params);
}

export default function ItemDetailPage({
  params,
  searchParams,
}: PageProps<'/items/[id]'>) {
  return <ItemDetail params={params} searchParams={searchParams} />;
}
