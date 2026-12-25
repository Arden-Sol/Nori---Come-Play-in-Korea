'use client';

import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { primaryButton, subText } from '@/styles/common.css';
import * as styles from './MyPage.css';

// API와 같은 기준이다.
const MAX_LENGTH = 30;

type NameFormProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (name: string) => Promise<void>;
  onCancel: () => void;
};

export function NameForm({
  value,
  onChange,
  onSubmit,
  onCancel,
}: NameFormProps) {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  // 처음 저장하기 전에는 잘못된 것을 알리지 않는다.
  const [isChecked, setIsChecked] = useState(false);
  const [status, setStatus] = useState<'sending' | 'error'>();

  // 누른 버튼이 사라지므로 키보드 위치를 입력하는 칸으로 옮긴다.
  useEffect(() => field.current?.focus(), []);

  const name = value.trim();
  const nameError =
    (name.length === 0 && 'Please enter your name.') ||
    (name.length > MAX_LENGTH &&
      `Please keep your name within ${MAX_LENGTH} characters.`);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === 'sending') return;
    setIsChecked(true);
    setStatus(undefined);
    if (nameError) return field.current?.focus();

    setStatus('sending');
    try {
      await onSubmit(name);
    } catch {
      setStatus('error');
    }
  }

  return (
    <form noValidate className={styles.form} onSubmit={handleSubmit}>
      <div>
        <label htmlFor={`${id}-name`} className={styles.label}>
          Your name
        </label>
        <input
          ref={field}
          id={`${id}-name`}
          type="text"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          aria-invalid={isChecked && Boolean(nameError)}
          aria-describedby={`${id}-error ${id}-hint`}
          className={styles.input}
        />
        <p id={`${id}-error`} role="alert" className={styles.error}>
          {isChecked && nameError}
        </p>
        <p id={`${id}-hint`} className={subText}>
          {name.length} / {MAX_LENGTH} · Everyone can see this name on your
          comments.
        </p>
      </div>

      {status === 'error' && (
        <p role="alert" className={styles.error}>
          We couldn’t save your name. Please try again.
        </p>
      )}
      <div className={styles.buttons}>
        <button
          type="submit"
          className={primaryButton}
          aria-disabled={status === 'sending'}
        >
          {status === 'sending' ? 'Saving…' : 'Save'}
        </button>
        <button type="button" className={styles.button} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
