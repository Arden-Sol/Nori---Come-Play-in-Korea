// 누른 버튼이 사라지고 새 내용이 나올 때, 키보드 위치를 새 내용으로 옮긴다. ref에 넣어 쓴다.
export function focusOnMount(element: HTMLElement | null) {
  element?.focus();
}
