'use client';

import { type FormEvent, useId, useRef, useState } from 'react';
import { primaryButton, subText, visuallyHidden } from '@/styles/common.css';
import type { CommentValues } from './comment-api';
import * as styles from './Comments.css';
import { focusOnMount } from './focus-on-mount';

const RATINGS = [1, 2, 3, 4, 5];
// API와 같은 기준이다.
const MAX_LENGTH = 1000;

export type FormValues = { rating: number | null; content: string };

type CommentFormProps = {
  title: string;
  submitLabel: string;
  values: FormValues;
  onChange: (values: FormValues) => void;
  onSubmit: (values: CommentValues) => Promise<void>;
  // 고칠 때만 있다.
  onCancel?: () => void;
};

export function CommentForm({
  title,
  submitLabel,
  values,
  onChange,
  onSubmit,
  onCancel,
}: CommentFormProps) {
  const id = useId();
  const firstRating = useRef<HTMLInputElement>(null);
  const contentField = useRef<HTMLTextAreaElement>(null);
  // 처음 누르기 전에는 빠진 것을 알리지 않는다.
  const [isChecked, setIsChecked] = useState(false);
  const [status, setStatus] = useState<'sending' | 'error'>();

  const { rating } = values;
  const content = values.content.trim();
  const ratingError = rating === null && 'Please choose a rating.';
  const contentError =
    (content.length === 0 && 'Please write your comment.') ||
    (content.length > MAX_LENGTH &&
      `Please keep your comment within ${MAX_LENGTH.toLocaleString('en-US')} characters.`);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === 'sending') return;
    setIsChecked(true);
    setStatus(undefined);
    if (rating === null) return firstRating.current?.focus();
    if (contentError) return contentField.current?.focus();

    setStatus('sending');
    try {
      await onSubmit({ rating, content });
    } catch {
      setStatus('error');
    }
  }

  return (
    <form noValidate className={styles.mine} onSubmit={handleSubmit}>
      <h3
        ref={onCancel && focusOnMount}
        tabIndex={-1}
        className={styles.subtitle}
      >
        {title}
      </h3>

      <fieldset
        className={styles.field}
        aria-describedby={`${id}-rating-error`}
      >
        <legend className={styles.label}>Your rating</legend>
        <div className={styles.ratings}>
          {RATINGS.map((value) => (
            <label key={value} className={styles.rating}>
              <input
                ref={value === RATINGS[0] ? firstRating : undefined}
                type="radio"
                name={`${id}-rating`}
                value={value}
                checked={rating === value}
                onChange={() => onChange({ ...values, rating: value })}
                className={visuallyHidden}
              />
              {value} <span aria-hidden="true">★</span>
              <span className={visuallyHidden}>out of {RATINGS.length}</span>
            </label>
          ))}
        </div>
        <p id={`${id}-rating-error`} role="alert" className={styles.error}>
          {isChecked && ratingError}
        </p>
      </fieldset>

      <div className={styles.field}>
        <label htmlFor={`${id}-content`} className={styles.label}>
          Your comment
        </label>
        <textarea
          ref={contentField}
          id={`${id}-content`}
          rows={4}
          value={values.content}
          onChange={(event) =>
            onChange({ ...values, content: event.currentTarget.value })
          }
          aria-invalid={isChecked && Boolean(contentError)}
          aria-describedby={`${id}-content-error ${id}-count`}
          className={styles.textarea}
        />
        <p id={`${id}-content-error`} role="alert" className={styles.error}>
          {isChecked && contentError}
        </p>
        <p id={`${id}-count`} className={subText}>
          {content.length.toLocaleString('en-US')} /{' '}
          {MAX_LENGTH.toLocaleString('en-US')}
        </p>
      </div>

      {status === 'error' && (
        <p role="alert" className={styles.error}>
          We couldn’t save your comment. Please try again.
        </p>
      )}
      <div className={styles.buttons}>
        <button
          type="submit"
          className={primaryButton}
          aria-disabled={status === 'sending'}
        >
          {status === 'sending' ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className={styles.button} onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
