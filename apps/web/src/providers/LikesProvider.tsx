'use client';

import {
  createContext,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from 'react';

export type Likes = { isLiked: boolean; likeCount: number };

type SaveLike = (liked: boolean) => Promise<Likes>;

type Entry = {
  // API가 마지막으로 알려준 상태
  saved: Likes;
  // 마지막으로 누른 상태
  wanted: boolean;
  saving?: Promise<void> | undefined;
};

type LikesStore = {
  // 이 브라우저에서 누른 것만 있다. 서버에서 받은 값보다 먼저 쓴다.
  changes: Record<string, Likes>;
  toggle: (key: string, initial: Likes, save: SaveLike) => Promise<void>;
  // 로그인한 회원이 바뀌면 부른다.
  resetLikes: () => void;
};

const LikesContext = createContext<LikesStore | null>(null);

// 상세 페이지에서 누른 좋아요가 뒤로 간 목록에도 보이게, 누른 결과를 모든 페이지가 함께 쓴다.
export function LikesProvider({ children }: { children: ReactNode }) {
  const [changes, setChanges] = useState<Record<string, Likes>>({});
  const entriesRef = useRef(new Map<string, Entry>());

  // 저장하지 못하면 누르기 전으로 되돌리고 에러를 던진다.
  function toggle(key: string, initial: Likes, save: SaveLike) {
    const entries = entriesRef.current;
    const entry = entries.get(key) ?? {
      saved: initial,
      wanted: initial.isLiked,
    };
    entries.set(key, entry);

    // 그사이 회원이 바뀌었으면 앞의 회원이 누른 것은 보여주거나 보내지 않는다.
    const isCurrent = () => entriesRef.current === entries;
    const show = () => {
      if (!isCurrent()) return;
      const likes = expectedLikes(entry);
      setChanges((current) => ({ ...current, [key]: likes }));
    };

    // 한 번에 하나만 보내고, 그동안 또 눌렀으면 마지막 상태로 맞춘다.
    async function sync() {
      try {
        while (isCurrent() && entry.wanted !== entry.saved.isLiked) {
          entry.saved = await save(entry.wanted);
          show();
        }
      } catch (error) {
        entry.wanted = entry.saved.isLiked;
        show();
        throw error;
      }
    }

    entry.wanted = !entry.wanted;
    show();
    entry.saving ??= sync().finally(() => {
      entry.saving = undefined;
    });
    return entry.saving;
  }

  function resetLikes() {
    entriesRef.current = new Map();
    setChanges({});
  }

  return (
    <LikesContext value={{ changes, toggle, resetLikes }}>
      {children}
    </LikesContext>
  );
}

// 저장을 기다리는 동안 보여줄 값
function expectedLikes({ saved, wanted }: Entry): Likes {
  if (saved.isLiked === wanted) return saved;
  return { isLiked: wanted, likeCount: saved.likeCount + (wanted ? 1 : -1) };
}

function useLikesStore(): LikesStore {
  const store = useContext(LikesContext);
  if (!store) throw new Error('좋아요는 LikesProvider 안에서 쓴다.');
  return store;
}

export function useResetLikes() {
  return useLikesStore().resetLikes;
}

// key는 무엇에 누른 좋아요인지 구분한다. 예: item-126508
export function useLike(key: string, initial: Likes, save: SaveLike) {
  const { changes, toggle } = useLikesStore();
  return {
    likes: changes[key] ?? initial,
    toggle: () => toggle(key, initial, save),
  };
}
