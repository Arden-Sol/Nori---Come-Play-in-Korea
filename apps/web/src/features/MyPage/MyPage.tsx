import { pageLayout, pageTitle } from '@/styles/common.css';
import { LikedItems } from './LikedItems';
import { MemberArea } from './MemberArea';

export function MyPage({
  searchParams,
}: Pick<PageProps<'/me'>, 'searchParams'>) {
  return (
    <div className={pageLayout}>
      <h1 className={pageTitle}>My page</h1>
      <MemberArea>
        <LikedItems searchParams={searchParams} />
      </MemberArea>
    </div>
  );
}
