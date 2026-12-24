import { NotFound } from '@/features/NotFound';

export function ItemNotFound() {
  return (
    <NotFound
      title="We couldn’t find this festival or attraction"
      message="It may have been removed, or the address may be wrong."
    />
  );
}
