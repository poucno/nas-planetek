import { useId } from 'react';
import FloatingPanel from './FloatingPanel';
import LeaderboardEntries from './LeaderboardEntries';
import LeaderboardHeader from './LeaderboardHeader';
import LeaderboardModeSelect from './LeaderboardModeSelect';
import type { LeaderboardsProps } from './leaderboardTypes';
import styles from './Leaderboards.module.css';

export type {
  LeaderboardContent,
  LeaderboardEntry,
  LeaderboardTab,
  LeaderboardsProps,
} from './leaderboardTypes';

const Leaderboards = ({
  entries,
  currentPlayerName,
  content,
  tabs,
  activeTabId,
  onTabChange,
  isLoading = false,
  loadingLabel = 'Loading leaderboard…',
  className,
}: LeaderboardsProps) => {
  const panelId = useId();
  const hasTabs = tabs !== undefined && tabs.length > 0;
  const modeSelect =
    hasTabs && activeTabId !== undefined ? (
      <LeaderboardModeSelect
        tabs={tabs}
        activeTabId={activeTabId}
        panelId={panelId}
        label={content.tabsLabel ?? 'Leaderboard categories'}
        onTabChange={(tabId) => onTabChange?.(tabId)}
      />
    ) : undefined;

  return (
    <FloatingPanel position="top-right" mobilePosition="bottom-right" size="wide" className={className}>
      <section className={styles.leaderboard}>
        <LeaderboardHeader
          eyebrow={content.eyebrow}
          title={content.title}
          subtitle={content.subtitle}
          action={modeSelect}
        />
        <div aria-busy={isLoading} className={styles.panel} id={panelId}>
          <LeaderboardEntries
            entries={entries}
            currentPlayerName={currentPlayerName}
            content={content}
            isLoading={isLoading}
            loadingLabel={loadingLabel}
          />
        </div>
      </section>
    </FloatingPanel>
  );
};

export default Leaderboards;
