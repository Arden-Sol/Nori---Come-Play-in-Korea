'use client';

import { ErrorMessage } from '@/components/ErrorMessage';
import { pageLayout } from '@/styles/common.css';

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className={pageLayout}>
      <ErrorMessage onRetry={retry} />
    </div>
  );
}
