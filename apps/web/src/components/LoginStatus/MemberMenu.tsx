'use client';

import Link from 'next/link';
import { type FocusEvent, useId, useRef, useState } from 'react';
import { useDismiss } from '@/lib/use-dismiss';
import { visuallyHidden } from '@/styles/common.css';
import * as styles from './MemberMenu.css';

type MemberMenuProps = { name: string; onLogout: () => void };

// 이름을 누르면 아래로 열리는 회원 메뉴
export function MemberMenu({ name, onLogout }: MemberMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  // 키보드로 메뉴 밖의 다음 자리로 옮겨 가면 닫는다.
  function handleBlur({ currentTarget, relatedTarget }: FocusEvent) {
    if (relatedTarget && !currentTarget.contains(relatedTarget)) {
      setIsOpen(false);
    }
  }

  return (
    <div className={styles.root} onBlur={handleBlur}>
      <button
        type="button"
        ref={button}
        className={styles.button}
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={styles.name}>{name}</span>
        <span className={visuallyHidden}>, account menu</span>
        <ArrowIcon />
      </button>
      {isOpen && (
        <MenuItems
          id={menuId}
          onLogout={onLogout}
          onClose={(hasFocus) => {
            setIsOpen(false);
            // 고르던 항목이 사라져도 키보드 위치를 잃지 않게 한다.
            if (hasFocus) button.current?.focus();
          }}
        />
      )}
    </div>
  );
}

type MenuItemsProps = {
  id: string;
  onLogout: () => void;
  // 메뉴 안의 항목에 키보드 위치가 있었는지 함께 알린다.
  onClose: (hasFocus: boolean) => void;
};

function MenuItems({ id, onLogout, onClose }: MenuItemsProps) {
  const list = useRef<HTMLUListElement>(null);

  function close() {
    onClose(Boolean(list.current?.contains(document.activeElement)));
  }
  useDismiss(list, close);

  return (
    <ul ref={list} id={id} className={styles.menu}>
      <li>
        <Link href="/me" className={styles.item} onClick={close}>
          My page
        </Link>
      </li>
      <li>
        <button
          type="button"
          className={styles.item}
          onClick={() => {
            close();
            onLogout();
          }}
        >
          Sign out
        </button>
      </li>
    </ul>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={styles.arrow}>
      <path d="M3.5 6 8 10.5 12.5 6" />
    </svg>
  );
}
