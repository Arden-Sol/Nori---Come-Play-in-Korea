import { ItemCard, ItemCardFields } from '@/components/ItemCard';
import { type FragmentType, useFragment } from '@/gql';
import { visuallyHidden } from '@/styles/common.css';
import * as styles from './ItemGrid.css';

type ItemGridProps = { items: FragmentType<typeof ItemCardFields>[] };

export function ItemGrid({ items }: ItemGridProps) {
  const cards = useFragment(ItemCardFields, items);
  return (
    <ul className={styles.grid}>
      {cards.map((item) => (
        <li key={item.id}>
          <ItemCard item={item} />
        </li>
      ))}
    </ul>
  );
}

// 불러오는 동안 카드가 들어갈 자리를 보여준다.
export function ItemGridSkeleton({ count }: { count: number }) {
  return (
    <>
      <output className={visuallyHidden}>Loading</output>
      <div className={styles.grid} aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className={styles.skeleton} />
        ))}
      </div>
    </>
  );
}
