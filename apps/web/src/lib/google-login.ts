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
  revoke(
    googleSub: string,
    callback: (response: { successful: boolean; error?: string }) => void,
  ): void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const GOOGLE_SCRIPT_URL = 'https://accounts.google.com/gsi/client?hl=en';

let googleScript: Promise<void> | undefined;

// Google의 파일을 한 번만 불러온다. next/script는 불러오는 중에 그려진 두 번째 버튼에
// 다 불러왔다고 알려주지 않아서 쓰지 않는다.
export function loadGoogleScript(): Promise<void> {
  googleScript ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = GOOGLE_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      // 다음에 버튼을 그릴 때 다시 불러온다.
      script.remove();
      googleScript = undefined;
      reject(new Error('Google 로그인 파일을 불러오지 못했습니다.'));
    };
    document.head.append(script);
  });
  return googleScript;
}

// 한 페이지에 버튼이 여러 개일 수 있어, 버튼마다 토큰을 받을 곳을 따로 둔다.
const tokenHandlers = new Map<string, (idToken: string) => void>();
let isInitialized = false;

function readyGoogleId(): GoogleId {
  const googleId = window.google?.accounts.id;
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!googleId || !clientId)
    throw new Error('Google 로그인을 쓸 수 없습니다.');

  // 여러 번 부르면 Google이 마지막 설정만 쓰므로 한 번만 부른다.
  if (!isInitialized) {
    googleId.initialize({
      client_id: clientId,
      callback: ({ credential, state = '' }) =>
        tokenHandlers.get(state)?.(credential),
    });
    isInitialized = true;
  }
  return googleId;
}

// 탈퇴한 회원의 Google 계정에 남은 Nori와의 연결을 끊는다. 끊지 못하면 에러를 던진다.
export async function disconnectGoogle(googleSub: string): Promise<void> {
  await loadGoogleScript();
  const googleId = readyGoogleId();
  await new Promise<void>((resolve, reject) => {
    googleId.revoke(googleSub, ({ successful, error }) => {
      if (successful) resolve();
      else reject(new Error(`Google과의 연결을 끊지 못했습니다: ${error}`));
    });
  });
}

// Google 버튼을 그리고, 계정을 고르면 ID 토큰을 넘겨준다. 창을 그냥 닫으면 아무 일도 없다.
export function renderGoogleButton(
  parent: HTMLElement,
  buttonId: string,
  onToken: (idToken: string) => void,
) {
  const googleId = readyGoogleId();
  tokenHandlers.set(buttonId, onToken);
  googleId.renderButton(parent, {
    theme: 'outline',
    size: 'large',
    locale: 'en',
    state: buttonId,
  });
}
