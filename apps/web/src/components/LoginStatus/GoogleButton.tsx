'use client';

import Script from 'next/script';
import { useId, useRef } from 'react';
import { GOOGLE_SCRIPT_URL, renderGoogleButton } from '@/lib/google-login';

type GoogleButtonProps = {
  onToken: (idToken: string) => void;
  // Google의 파일을 불러오지 못했을 때
  onError: () => void;
};

export function GoogleButton({ onToken, onError }: GoogleButtonProps) {
  const buttonId = useId();
  const button = useRef<HTMLDivElement>(null);

  function showButton() {
    if (!button.current) return;
    try {
      renderGoogleButton(button.current, buttonId, onToken);
    } catch {
      onError();
    }
  }

  return (
    <>
      <div ref={button} />
      <Script src={GOOGLE_SCRIPT_URL} onReady={showButton} onError={onError} />
    </>
  );
}
