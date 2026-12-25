'use client';

import { type ReactNode, useState } from 'react';
import { LoginButton } from '@/components/LoginStatus';
import { useLogin } from '@/providers/LoginProvider';
import { notice, visuallyHidden } from '@/styles/common.css';
import { DeleteAccount } from './DeleteAccount';
import { MyName } from './MyName';
import * as styles from './MyPage.css';

// 고치고 있는 이름. 로그인이 풀렸다가 같은 회원이 다시 로그인하면 이어서 고친다.
type Draft = { userId: number; name: string };

// 회원에게만 이름과 children을 보여주고, 비회원에게는 로그인을 안내한다.
export function MemberArea({ children }: { children: ReactNode }) {
  const { user, isExpired } = useLogin();
  const [draft, setDraft] = useState<Draft | null>(null);

  if (user === undefined) {
    return (
      <>
        <output className={visuallyHidden}>Loading</output>
        <div className={styles.skeleton} />
      </>
    );
  }

  if (user === null) {
    return (
      <div className={notice}>
        {isExpired ? (
          <p role="alert">
            You’ve been signed out. Please sign in again.
            {draft && ' We kept the name you typed.'}
          </p>
        ) : (
          <p>Sign in to see your page.</p>
        )}
        <LoginButton />
      </div>
    );
  }

  return (
    <>
      <MyName
        // 다른 회원으로 바뀌면 앞의 회원에게 보인 안내를 지운다.
        key={user.id}
        name={user.name}
        draft={draft?.userId === user.id ? draft.name : null}
        onDraftChange={(name) =>
          setDraft(name === null ? null : { userId: user.id, name })
        }
      />
      {children}
      <DeleteAccount />
    </>
  );
}
