import { useEffect, useId, useRef, useState } from 'react';
import styles from './Leaderboards.module.css';
import type { LeaderboardTab } from './leaderboardTypes';

type LeaderboardModeSelectProps = {
  tabs: readonly LeaderboardTab[];
  activeTabId: string;
  panelId: string;
  label: string;
  onTabChange: (tabId: string) => void;
};

const LeaderboardModeSelect = ({
  tabs,
  activeTabId,
  panelId,
  label,
  onTabChange,
}: LeaderboardModeSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];
  const activeLabel = typeof activeTab?.label === 'string' ? activeTab.label : '';

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    menuRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();

    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  const selectTab = (tabId: string) => {
    onTabChange(tabId);
    setIsOpen(false);
    buttonRef.current?.focus();
  };

  const moveFocus = (direction: 1 | -1 | 'first' | 'last') => {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? [],
    );
    if (items.length === 0) return;
    const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement);
    const nextIndex =
      direction === 'first'
        ? 0
        : direction === 'last'
          ? items.length - 1
          : (currentIndex + direction + items.length) % items.length;
    items[nextIndex]?.focus();
  };

  return (
    <span className={styles.modeSelectWrap} ref={rootRef}>
      <button
        aria-controls={`${panelId} ${menuId}`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={activeLabel ? `${label}: ${activeLabel}` : label}
        className={styles.modeSelectButton}
        onClick={() => setIsOpen((open) => !open)}
        ref={buttonRef}
        type="button"
      >
        <span className={styles.modeSelectValue}>{activeTab?.label}</span>
        <svg aria-hidden="true" className={styles.modeSelectChevron} viewBox="0 0 24 24">
          <path
            d="m6 9 6 6 6-6"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </svg>
      </button>
      {isOpen && (
        <div
          aria-label={label}
          className={styles.modeSelectMenu}
          id={menuId}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              moveFocus(1);
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              moveFocus(-1);
            } else if (event.key === 'Home') {
              event.preventDefault();
              moveFocus('first');
            } else if (event.key === 'End') {
              event.preventDefault();
              moveFocus('last');
            }
          }}
          ref={menuRef}
          role="menu"
        >
          {tabs.map((tab) => (
            <button
              aria-checked={tab.id === activeTabId}
              className={styles.modeSelectOption}
              key={tab.id}
              onClick={() => selectTab(tab.id)}
              role="menuitemradio"
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}
    </span>
  );
};

export default LeaderboardModeSelect;
