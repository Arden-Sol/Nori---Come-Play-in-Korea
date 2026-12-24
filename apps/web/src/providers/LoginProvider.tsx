'use client';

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
};

const LoginContext = createContext<Login | null>(null);

// 화면에 보여줄 로그인 상태. 본인확인은 요청할 때마다 API가 쿠키로 한다.
export function LoginProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LoginUser | null>();

  useEffect(() => {
    // 확인하지 못하면 비회원으로 보여준다.
    graphqlClient.request(MeQueryDocument).then(
      ({ me }) => setUser(me ?? null),
      () => setUser(null),
    );
  }, []);

  async function login(idToken: string) {
    const data = await graphqlClient.request(LoginMutation, { idToken });
    setUser(data.login);
  }

  async function logout() {
    await graphqlClient.request(LogoutMutation);
    setUser(null);
  }

  return (
    <LoginContext value={{ user, login, logout }}>{children}</LoginContext>
  );
}

export function useLogin(): Login {
  const login = useContext(LoginContext);
  if (!login) throw new Error('useLogin은 LoginProvider 안에서 쓴다.');
  return login;
}
