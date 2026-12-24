type GoogleId = {
  initialize(options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
  }): void;
  renderButton(
    parent: HTMLElement,
    options: { theme: 'outline'; size: 'large'; locale: string },
  ): void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

export const GOOGLE_SCRIPT_URL = 'https://accounts.google.com/gsi/client?hl=en';

// Google 버튼을 그리고, 계정을 고르면 ID 토큰을 넘겨준다. 창을 그냥 닫으면 아무 일도 없다.
export function renderGoogleButton(
  parent: HTMLElement,
  onToken: (idToken: string) => void,
) {
  const googleId = window.google?.accounts.id;
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!googleId || !clientId)
    throw new Error('Google 로그인을 쓸 수 없습니다.');

  googleId.initialize({
    client_id: clientId,
    callback: ({ credential }) => onToken(credential),
  });
  googleId.renderButton(parent, {
    theme: 'outline',
    size: 'large',
    locale: 'en',
  });
}
