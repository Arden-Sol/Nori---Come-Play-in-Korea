'use client';

import { useEffect, useEffectEvent, useId, useRef } from 'react';
import { loadGoogleScript, renderGoogleButton } from '@/lib/google-login';

type GoogleButtonProps = {
  onToken: (idToken: string) => void;
  // Google의 파일을 불러오지 못했을 때
  onError: () => void;
};

export function GoogleButton({ onToken, onError }: GoogleButtonProps) {
  const buttonId = useId();
  const button = useRef<HTMLDivElement>(null);
  const handleToken = useEffectEvent(onToken);
  const handleError = useEffectEvent(onError);

  useEffect(() => {
    let isCurrent = true;

    async function showButton() {
      try {
        await loadGoogleScript();
        if (!isCurrent || !button.current) return;
        renderGoogleButton(button.current, buttonId, (idToken) =>
          handleToken(idToken),
        );
      } catch {
        if (isCurrent) handleError();
      }
    }

    void showButton();
    return () => {
      isCurrent = false;
    };
  }, [buttonId]);

  return <div ref={button} />;
}
