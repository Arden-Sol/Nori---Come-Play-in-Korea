'use client';

import { useId, useLayoutEffect, useRef, useState } from 'react';
import { disconnectGoogle } from '@/lib/google-login';
import { errorCode } from '@/lib/graphql';
import { useLogin } from '@/providers/LoginProvider';
import { sectionTitle } from '@/styles/common.css';
import { deleteMyAccount } from './delete-my-account';
import * as styles from './MyPage.css';

export function DeleteAccount() {
  const { finishDeletion, expireLogin } = useLogin();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<'sending' | 'error'>();
  const isSending = status === 'sending';

  // 다른 페이지에 다녀와도 화면의 상태가 남으므로, 떠날 때 창을 닫는다.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  async function handleDelete() {
    if (isSending) return;
    setStatus('sending');
    try {
      const googleSub = await deleteMyAccount();
      // 연결을 끊지 못해도 탈퇴는 끝났으므로 기다리거나 알리지 않는다.
      disconnectGoogle(googleSub).catch(() => {});
      finishDeletion();
    } catch (error) {
      if (errorCode(error) === 'UNAUTHENTICATED') expireLogin();
      else setStatus('error');
    }
  }

  return (
    <>
      <button
        type="button"
        className={styles.deleteAccount}
        onClick={() => dialog.current?.showModal()}
      >
        Delete account
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        // 탈퇴하는 동안에는 Esc 키로도 닫지 못하게 한다.
        onKeyDown={(event) => {
          if (isSending && event.key === 'Escape') event.preventDefault();
        }}
        onCancel={(event) => {
          if (isSending) event.preventDefault();
        }}
        onClose={() => setStatus(undefined)}
      >
        <div className={styles.dialogContent}>
          <h2 id={`${id}-title`} className={sectionTitle}>
            Delete your account?
          </h2>
          <div id={`${id}-description`}>
            <p>This will permanently delete:</p>
            <ul className={styles.deletedThings}>
              <li>Your name and email</li>
              <li>Your comments and ratings</li>
              <li>Your likes</li>
            </ul>
            <p>You can’t undo this.</p>
          </div>
          {status === 'error' && (
            <p role="alert" className={styles.error}>
              We couldn’t delete your account. Please try again.
            </p>
          )}
          {/* 창을 열면 맨 앞의 버튼이 골라지므로 취소를 앞에 둔다. */}
          <div className={styles.buttons}>
            <button
              type="button"
              className={styles.button}
              aria-disabled={isSending}
              onClick={() => {
                if (!isSending) dialog.current?.close();
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className={`${styles.button} ${styles.deleteButton}`}
              aria-disabled={isSending}
              onClick={handleDelete}
            >
              {isSending ? 'Deleting…' : 'Yes, delete'}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
