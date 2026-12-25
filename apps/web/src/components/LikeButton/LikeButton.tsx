'use client';

import { useEffect, useRef, useState } from 'react';
import { LoginButton } from '@/components/LoginStatus';
import { formatLikes } from '@/lib/format-likes';
import { errorCode } from '@/lib/graphql';
import { type Likes, useLike } from '@/providers/LikesProvider';
import { useLogin } from '@/providers/LoginProvider';
import * as styles from './LikeButton.css';

const SCREEN_MARGIN = 16;

export type LikeButtonProps = {
  // 무엇에 누르는지 구분하는 값
  likeKey: string;
  // 서버에서 받은 값
  initial: Likes;
  save: (liked: boolean) => Promise<Likes>;
  // 안내에 쓰는 말. 예: place
  target: string;
  // 화면을 읽어주는 프로그램이 읽을 이름
  name: string;
  // 하트만 보여줄지, 글과 수도 함께 보여줄지
  variant: 'icon' | 'count';
  // 로그인이 풀린 것을 알게 되면 부른다.
  onExpire?: () => void;
};

type Notice = 'signIn' | 'notFound' | 'error';

export function LikeButton({
  likeKey,
  initial,
  save,
  target,
  name,
  variant,
  onExpire,
}: LikeButtonProps) {
  const { user, isExpired, expireLogin } = useLogin();
  const { likes, toggle } = useLike(likeKey, initial, save);
  const [notice, setNotice] = useState<Notice | null>(null);

  // 로그인하면 안내를 닫는다.
  if (user && notice === 'signIn') setNotice(null);

  // 로그아웃한 직후에는 서버에서 받은 값이 앞의 회원 것일 수 있다.
  const isLiked = user !== null && likes.isLiked;
  const count = likes.likeCount.toLocaleString('en-US');

  async function handleClick() {
    if (user === null) {
      setNotice('signIn');
      return;
    }
    setNotice(null);
    try {
      await toggle();
    } catch (error) {
      const code = errorCode(error);
      if (code === 'UNAUTHENTICATED') {
        // 로그인을 확인하기 전에 누른 비회원에게는 풀렸다고 하지 않는다.
        if (user) {
          expireLogin();
          onExpire?.();
        }
        setNotice('signIn');
      } else {
        setNotice(code === 'NOT_FOUND' ? 'notFound' : 'error');
      }
    }
  }

  const messages: Record<Notice, string> = {
    signIn: isExpired
      ? 'You’ve been signed out. Please sign in again.'
      : `Sign in to like this ${target}.`,
    notFound: `We couldn’t find this ${target}. It may have been removed.`,
    error: 'We couldn’t save your like. Please try again.',
  };

  return (
    <div className={styles.root}>
      <button
        type="button"
        className={variant === 'icon' ? styles.iconButton : styles.countButton}
        aria-pressed={isLiked}
        aria-label={
          variant === 'icon'
            ? `Like ${name}`
            : `Like ${name}, ${formatLikes(likes.likeCount)}`
        }
        onClick={handleClick}
      >
        <HeartIcon />
        {variant === 'count' && (
          <span>
            {isLiked ? 'Liked' : 'Like'} · {count}
          </span>
        )}
      </button>
      {notice && (
        <LikeNotice
          className={
            variant === 'icon' ? styles.iconNotice : styles.countNotice
          }
          message={messages[notice]}
          needsLogin={notice === 'signIn'}
          onClose={() => setNotice(null)}
        />
      )}
    </div>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.heart}>
      <path d="M12 20.5C5.5 15.8 3 12.4 3 8.9A4.9 4.9 0 0 1 12 6.3 4.9 4.9 0 0 1 21 8.9c0 3.5-2.5 6.9-9 11.6z" />
    </svg>
  );
}

type LikeNoticeProps = {
  className: string;
  message: string;
  needsLogin: boolean;
  onClose: () => void;
};

// 버튼 바로 아래에 띄운다. 바깥을 누르거나 Esc 키를 누르면 닫힌다.
function LikeNotice({
  className,
  message,
  needsLogin,
  onClose,
}: LikeNoticeProps) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handlePointerDown({ target }: PointerEvent) {
      // 버튼을 다시 누른 것은 버튼이 처리한다.
      if (!box.current?.parentElement?.contains(target as Node)) onClose();
    }
    function handleKeyDown({ key }: KeyboardEvent) {
      if (key === 'Escape') onClose();
    }
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  // 안내가 화면 밖으로 나가면 안쪽으로 민다.
  useEffect(() => {
    const { style } = box.current!;
    // 이미 옮긴 자리가 아니라 원래 자리에서 잰다.
    style.transform = 'none';
    const { left, right } = box.current!.getBoundingClientRect();
    const maxRight = document.documentElement.clientWidth - SCREEN_MARGIN;
    const shift =
      Math.max(SCREEN_MARGIN - left, 0) - Math.max(right - maxRight, 0);
    style.transform = `translateX(${shift}px)`;
  }, []);

  return (
    <div ref={box} className={className}>
      <p role="alert">{message}</p>
      {needsLogin && <LoginButton />}
      <button type="button" className={styles.closeButton} onClick={onClose}>
        Close
      </button>
    </div>
  );
}
