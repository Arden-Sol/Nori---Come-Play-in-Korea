'use client';

import { useEffect, useRef, useState } from 'react';
import { errorCode } from '@/lib/graphql';
import { useLogin } from '@/providers/LoginProvider';
import * as styles from './MyPage.css';
import { NameForm } from './NameForm';
import { updateMyName } from './update-my-name';

type MyNameProps = {
  name: string;
  // 고치고 있는 이름. 고치지 않는 동안에는 null
  draft: string | null;
  onDraftChange: (draft: string | null) => void;
};

export function MyName({ name, draft, onDraftChange }: MyNameProps) {
  const { updateUser, expireLogin } = useLogin();
  const [message, setMessage] = useState('');
  const editButton = useRef<HTMLButtonElement>(null);
  const isEditing = draft !== null;
  const wasEditing = useRef(isEditing);

  // 고치는 칸이 사라져도 키보드 위치를 잃지 않게 한다.
  useEffect(() => {
    if (wasEditing.current && !isEditing) editButton.current?.focus();
    wasEditing.current = isEditing;
  }, [isEditing]);

  // 다른 페이지에 다녀와도 화면의 상태가 남으므로, 떠날 때 안내를 지운다.
  useEffect(() => () => setMessage(''), []);

  // 여기서 처리하지 못한 에러는 던져서, 고치는 칸에서 안내를 보여주게 한다.
  async function save(newName: string) {
    try {
      updateUser(await updateMyName(newName));
    } catch (error) {
      if (errorCode(error) !== 'UNAUTHENTICATED') throw error;
      expireLogin();
      return;
    }
    onDraftChange(null);
    setMessage('Your name has been updated.');
  }

  return (
    <div className={styles.myName}>
      {draft === null ? (
        <div className={styles.nameRow}>
          <p className={styles.name}>{name}</p>
          <button
            type="button"
            ref={editButton}
            className={styles.button}
            onClick={() => {
              setMessage('');
              onDraftChange(name);
            }}
          >
            Edit name
          </button>
        </div>
      ) : (
        <NameForm
          value={draft}
          onChange={onDraftChange}
          onSubmit={save}
          onCancel={() => onDraftChange(null)}
        />
      )}
      <output className={styles.message}>{message}</output>
    </div>
  );
}
