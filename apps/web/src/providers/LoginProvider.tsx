'use client';

import { useRouter } from 'next/navigation';
import {
  createContext,
  type ReactNode,
  startTransition,
  useContext,
  useEffect,
  useState,
} from 'react';
import { graphql } from '@/gql';
import type { MeQuery } from '@/gql/graphql';
import { graphqlClient } from '@/lib/graphql';
import { useResetLikes } from './LikesProvider';

const MeQueryDocument = graphql(`
  query Me {
    me {
      id
      name
    }
  }
`);

const LoginMutation = graphql(`
  mutation Login($idToken: String!) {
    login(idToken: $idToken) {
      id
      name
    }
  }
`);

const LogoutMutation = graphql(`
  mutation Logout {
    logout
  }
`);

export type LoginUser = NonNullable<MeQuery['me']>;

type Login = {
  // 확인하는 중이면 undefined, 비회원이면 null
  user: LoginUser | null | undefined;
  login: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  // 회원이 자신의 정보를 고쳤을 때 부른다. 누른 좋아요와 보던 목록은 그대로 둔다.
  updateUser: (user: LoginUser) => void;
  // 쓰는 동안 로그인이 풀렸으면 true. 다시 로그인하면 false
  isExpired: boolean;
  // API가 로그인이 풀렸다고 알려주면 부른다.
  expireLogin: () => void;
  // 로그인이 풀렸는지 확실하지 않을 때 부른다. 풀렸으면 expireLogin과 같다.
  checkLogin: () => Promise<void>;
  // 탈퇴한 뒤 첫 화면에 안내를 보여주는 동안 true
  isDeleted: boolean;
  // API가 회원을 탈퇴시킨 뒤에 부른다. 비회원으로 첫 화면을 보여준다.
  finishDeletion: () => void;
  // 탈퇴했다는 안내를 지울 때 부른다.
  clearDeletion: () => void;
};

const LoginContext = createContext<Login | null>(null);

// 화면에 보여줄 로그인 상태. 본인확인은 요청할 때마다 API가 쿠키로 한다.
export function LoginProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LoginUser | null>();
  const [isExpired, setIsExpired] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const router = useRouter();
  const resetLikes = useResetLikes();

  useEffect(() => {
    // 확인하지 못하면 비회원으로 보여준다.
    graphqlClient.request(MeQueryDocument).then(
      ({ me }) => setUser(me ?? null),
      () => setUser(null),
    );
  }, []);

  // 서버에서 만든 화면에는 앞의 회원이 누른 좋아요가 있으므로 다시 불러온다.
  function changeUser(next: LoginUser | null) {
    setUser(next);
    resetLikes();
    router.refresh();
  }

  async function login(idToken: string) {
    const data = await graphqlClient.request(LoginMutation, { idToken });
    changeUser(data.login);
    setIsExpired(false);
    setIsDeleted(false);
  }

  async function logout() {
    await graphqlClient.request(LogoutMutation);
    changeUser(null);
  }

  function updateUser(next: LoginUser) {
    // 저장하는 동안 로그아웃했거나 다른 회원으로 바뀌었으면 넣지 않는다.
    setUser((current) => (current?.id === next.id ? next : current));
  }

  function expireLogin() {
    changeUser(null);
    setIsExpired(true);
  }

  function finishDeletion() {
    // 마이페이지에 로그인 안내가 잠깐 보이지 않게, 첫 화면과 함께 바꾼다.
    startTransition(() => {
      router.push('/');
      changeUser(null);
      setIsDeleted(true);
    });
  }

  async function checkLogin() {
    try {
      const { me } = await graphqlClient.request(MeQueryDocument);
      if (!me) expireLogin();
    } catch {
      // 확인하지 못하면 지금 상태를 그대로 둔다.
    }
  }

  return (
    <LoginContext
      value={{
        user,
        login,
        logout,
        updateUser,
        isExpired,
        expireLogin,
        checkLogin,
        isDeleted,
        finishDeletion,
        clearDeletion: () => setIsDeleted(false),
      }}
    >
      {children}
    </LoginContext>
  );
}

export function useLogin(): Login {
  const login = useContext(LoginContext);
  if (!login) throw new Error('useLogin은 LoginProvider 안에서 쓴다.');
  return login;
}
