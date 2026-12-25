import Link from 'next/link';
import { Suspense } from 'react';
import { ItemGrid, ItemGridSkeleton } from '@/components/ItemGrid';
import { pageLayout, pageTitle, sectionTitle } from '@/styles/common.css';
import { AccountDeletedNotice } from './AccountDeletedNotice';
import { findHomeItems, HOME_ITEM_COUNT } from './find-home-items';
import * as styles from './Home.css';

const SECTIONS = [
  { list: 'festivals', title: 'Festivals', linkText: 'See all festivals' },
  {
    list: 'attractions',
    title: 'Attractions',
    linkText: 'See all attractions',
  },
] as const;

export function Home() {
  return (
    <div className={pageLayout}>
      <AccountDeletedNotice />
      <h1 className={pageTitle}>
        Discover festivals and attractions across Korea
      </h1>
      {SECTIONS.map(({ list, title, linkText }) => (
        <section key={list} className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={sectionTitle}>{title}</h2>
            <Link href={`/${list}`} className={styles.link}>
              {linkText}
            </Link>
          </div>
          <Suspense fallback={<ItemGridSkeleton count={HOME_ITEM_COUNT} />}>
            <SectionItems list={list} />
          </Suspense>
        </section>
      ))}
    </div>
  );
}

async function SectionItems({ list }: { list: 'festivals' | 'attractions' }) {
  const { items } = (await findHomeItems())[list];
  if (items.length === 0) return <p>There is nothing to show yet.</p>;
  return <ItemGrid items={items} />;
}
