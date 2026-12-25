'use client';

import { useRouter } from 'next/navigation';
import {
  createContext,
  type ReactNode,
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
  // 쓰는 동안 로그인이 풀렸으면 true. 다시 로그인하면 false
  isExpired: boolean;
  // API가 로그인이 풀렸다고 알려주면 부른다.
  expireLogin: () => void;
};

const LoginContext = createContext<Login | null>(null);

// 화면에 보여줄 로그인 상태. 본인확인은 요청할 때마다 API가 쿠키로 한다.
export function LoginProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LoginUser | null>();
  const [isExpired, setIsExpired] = useState(false);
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
  }

  async function logout() {
    await graphqlClient.request(LogoutMutation);
    changeUser(null);
  }

  function expireLogin() {
    changeUser(null);
    setIsExpired(true);
  }

  return (
    <LoginContext value={{ user, login, logout, isExpired, expireLogin }}>
      {children}
    </LoginContext>
  );
}

export function useLogin(): Login {
  const login = useContext(LoginContext);
  if (!login) throw new Error('useLogin은 LoginProvider 안에서 쓴다.');
  return login;
}
