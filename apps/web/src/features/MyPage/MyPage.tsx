import { pageLayout, pageTitle } from '@/styles/common.css';
import { MemberArea } from './MemberArea';

export function MyPage() {
  return (
    <div className={pageLayout}>
      <h1 className={pageTitle}>My page</h1>
      <MemberArea />
    </div>
  );
}
