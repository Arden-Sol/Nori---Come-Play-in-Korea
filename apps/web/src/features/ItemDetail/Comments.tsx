'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { LoginButton } from '@/components/LoginStatus';
import { errorCode } from '@/lib/graphql';
import { useLogin } from '@/providers/LoginProvider';
import {
  notice,
  primaryButton,
  sectionTitle,
  visuallyHidden,
} from '@/styles/common.css';
import {
  type Comment,
  createComment,
  deleteComment,
  findCommentSection,
  updateComment,
} from './comment-api';
import { CommentForm, type FormValues } from './CommentForm';
import { CommentList } from './CommentList';
import * as styles from './Comments.css';
import { section } from './ItemDetail.css';
import { MyComment } from './MyComment';

// 쓰고 있는 글. 로그인이 풀렸다가 같은 회원이 다시 로그인하면 이어서 쓴다.
type Draft = FormValues & {
  userId: number;
  // 고치고 있는 댓글. 새로 쓰는 글이면 null
  commentId: number | null;
};

type CommentsProps = { itemId: number; isUpcoming: boolean };

export function Comments(props: CommentsProps) {
  const { user } = useLogin();
  const [attempt, setAttempt] = useState(0);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [message, setMessage] = useState('');
  const top = useRef<HTMLElement>(null);

  return (
    <section ref={top} className={section}>
      <h2 className={sectionTitle}>Comments</h2>
      <output className={styles.message}>{message}</output>
      {user === undefined ? (
        <CommentsSkeleton />
      ) : (
        // 로그인이 바뀌거나 다시 불러와야 하면 처음부터 시작한다.
        <CommentSection
          key={`${user?.id}-${attempt}`}
          {...props}
          draft={draft}
          onDraftChange={setDraft}
          onMessage={setMessage}
          onReload={() => setAttempt(attempt + 1)}
          // 처음부터 다시 그리면 누른 버튼의 안내가 사라지므로, 맨 위의 로그인 안내를 보여준다.
          onLikeExpire={() => top.current?.scrollIntoView()}
        />
      )}
    </section>
  );
}

type CommentSectionProps = CommentsProps & {
  draft: Draft | null;
  onDraftChange: (draft: Draft | null) => void;
  // 저장한 결과를 알린다.
  onMessage: (message: string) => void;
  onReload: () => void;
  onLikeExpire: () => void;
};

function CommentSection({
  itemId,
  isUpcoming,
  draft,
  onDraftChange,
  onMessage,
  onReload,
  onLikeExpire,
}: CommentSectionProps) {
  const router = useRouter();
  const { user, isExpired, expireLogin } = useLogin();
  // 불러오는 중이면 undefined, 불러오지 못했으면 null
  const [data, setData] = useState<Awaited<
    ReturnType<typeof findCommentSection>
  > | null>();

  useEffect(() => {
    let isCurrent = true;
    findCommentSection(itemId).then(
      (loaded) => isCurrent && setData(loaded),
      () => isCurrent && setData(null),
    );
    return () => {
      isCurrent = false;
    };
  }, [itemId]);

  if (data === undefined) return <CommentsSkeleton />;

  if (data === null) {
    return (
      <div role="alert" className={notice}>
        <p>We couldn’t load the comments. Please try again in a moment.</p>
        <button type="button" className={primaryButton} onClick={onReload}>
          Try again
        </button>
      </div>
    );
  }

  const { mine, page } = data;

  // 여기서 처리하지 못한 에러는 던져서, 누른 곳에서 안내를 보여주게 한다.
  async function change(action: () => Promise<Comment | null>, done: string) {
    onMessage('');
    try {
      const saved = await action();
      setData((current) => current && { ...current, mine: saved });
      if (saved) onDraftChange(null);
      onMessage(done);
    } catch (error) {
      const code = errorCode(error);
      if (code === 'UNAUTHENTICATED') {
        expireLogin();
        return;
      }
      if (code === 'CONFLICT') {
        onMessage(
          'You already left a comment here, so this one wasn’t posted.',
        );
      } else if (code === 'NOT_FOUND' && mine) {
        onMessage('This comment was already deleted.');
        // 고치던 글은 새로 쓰는 칸에 남긴다.
        if (draft) onDraftChange({ ...draft, commentId: null });
      } else {
        throw error;
      }
      onReload();
    }
    // 이름 아래의 평균 별점과 댓글 수를 다시 불러온다.
    router.refresh();
  }

  function renderTop() {
    // 자신의 댓글은 로그인한 회원에게만 온다.
    const myDraft =
      user &&
      draft?.userId === user.id &&
      draft.commentId === (mine?.id ?? null)
        ? draft
        : null;
    const saveDraft = (values: FormValues) =>
      user &&
      onDraftChange({
        ...values,
        userId: user.id,
        commentId: mine?.id ?? null,
      });

    if (mine && myDraft) {
      return (
        <CommentForm
          key="edit"
          title="Edit your comment"
          submitLabel="Save changes"
          values={myDraft}
          onChange={saveDraft}
          onSubmit={(values) =>
            change(
              () => updateComment(mine.id, values),
              'Your comment has been updated.',
            )
          }
          onCancel={() => onDraftChange(null)}
        />
      );
    }
    if (mine) {
      return (
        <MyComment
          comment={mine}
          onEdit={() => {
            onMessage('');
            saveDraft({ rating: mine.rating, content: mine.content });
          }}
          onDelete={() =>
            change(async () => {
              await deleteComment(mine.id);
              return null;
            }, 'Your comment has been deleted.')
          }
        />
      );
    }
    if (isUpcoming) {
      return <p>You can leave a comment once this festival starts.</p>;
    }
    if (!user) {
      return (
        <div className={styles.login}>
          {isExpired ? (
            <p role="alert">
              You’ve been signed out. Please sign in again.
              {draft && ' We kept what you wrote.'}
            </p>
          ) : (
            <p>Sign in to leave a comment.</p>
          )}
          <LoginButton />
        </div>
      );
    }
    return (
      <CommentForm
        key="new"
        title="Leave a comment"
        submitLabel="Post comment"
        values={myDraft ?? { rating: null, content: '' }}
        onChange={saveDraft}
        onSubmit={(values) =>
          change(
            () => createComment(itemId, values),
            'Your comment has been posted.',
          )
        }
      />
    );
  }

  return (
    <>
      {renderTop()}
      {!mine && page.comments.length === 0 && <p>No comments yet.</p>}
      <CommentList itemId={itemId} firstPage={page} onExpire={onLikeExpire} />
    </>
  );
}

function CommentsSkeleton() {
  return (
    <>
      <output className={visuallyHidden}>Loading comments</output>
      <div className={styles.skeleton} />
    </>
  );
}
