import { type RefObject, useEffect } from 'react';

// 버튼 아래에 띄운 상자를, 바깥을 누르거나 Esc 키를 누르면 닫는다. 상자가 보이는 동안에만 쓴다.
export function useDismiss(
  box: RefObject<HTMLElement | null>,
  onDismiss: () => void,
) {
  useEffect(() => {
    function handlePointerDown({ target }: PointerEvent) {
      // 상자를 띄운 버튼도 같은 부모 안에 있다. 버튼을 다시 누른 것은 버튼이 처리한다.
      if (!box.current?.parentElement?.contains(target as Node)) onDismiss();
    }
    function handleKeyDown({ key }: KeyboardEvent) {
      if (key === 'Escape') onDismiss();
    }
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [box, onDismiss]);
}
