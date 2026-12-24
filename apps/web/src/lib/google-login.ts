type GoogleId = {
  initialize(options: {
    client_id: string;
    callback: (response: { credential: string; state?: string }) => void;
  }): void;
  renderButton(
    parent: HTMLElement,
    options: {
      theme: 'outline';
      size: 'large';
      locale: string;
      // 어느 버튼을 눌렀는지 알 수 있게 토큰과 함께 돌려받는 값
      state: string;
    },
  ): void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

export const GOOGLE_SCRIPT_URL = 'https://accounts.google.com/gsi/client?hl=en';

// 한 페이지에 버튼이 여러 개일 수 있어, 버튼마다 토큰을 받을 곳을 따로 둔다.
const tokenHandlers = new Map<string, (idToken: string) => void>();
let isInitialized = false;

// Google 버튼을 그리고, 계정을 고르면 ID 토큰을 넘겨준다. 창을 그냥 닫으면 아무 일도 없다.
export function renderGoogleButton(
  parent: HTMLElement,
  buttonId: string,
  onToken: (idToken: string) => void,
) {
  const googleId = window.google?.accounts.id;
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!googleId || !clientId)
    throw new Error('Google 로그인을 쓸 수 없습니다.');

  tokenHandlers.set(buttonId, onToken);
  // 여러 번 부르면 Google이 마지막 설정만 쓰므로 한 번만 부른다.
  if (!isInitialized) {
    googleId.initialize({
      client_id: clientId,
      callback: ({ credential, state = '' }) =>
        tokenHandlers.get(state)?.(credential),
    });
    isInitialized = true;
  }
  googleId.renderButton(parent, {
    theme: 'outline',
    size: 'large',
    locale: 'en',
    state: buttonId,
  });
}
