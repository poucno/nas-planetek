import type { ReactNode } from 'react';
import type { LeaderboardContent, LeaderboardEntry } from './leaderboardTypes';
import { formatScore } from '../formatScore';
import styles from './Leaderboards.module.css';

type LeaderboardEntriesProps = {
  entries: LeaderboardEntry[];
  currentPlayerName: string;
  content: LeaderboardContent;
  isLoading: boolean;
  loadingLabel: ReactNode;
};

const TOP_ENTRIES = 5;

const LeaderboardEntries = ({
  entries,
  currentPlayerName,
  content,
  isLoading,
  loadingLabel,
}: LeaderboardEntriesProps) => {
  const currentPlayer = entries.find((entry) => entry.name === currentPlayerName);
  const visibleEntries = entries.slice(0, TOP_ENTRIES);

  return (
    <>
      {content.scoreNote && (
        <div className={styles.scoreNote}>
          <span className={styles.scoreIcon}>✦</span>
          {content.scoreNote}
        </div>
      )}

      <ol className={styles.entries}>
        {isLoading ? (
          <li className={styles.emptyState}>{loadingLabel}</li>
        ) : visibleEntries.length > 0 ? (
          visibleEntries.map((entry) => (
            <LeaderboardEntryRow
              content={content}
              currentPlayerName={currentPlayerName}
              entry={entry}
              key={`${entry.rank}-${entry.name}`}
            />
          ))
        ) : (
          <li className={styles.emptyState}>{content.emptyState}</li>
        )}
      </ol>

      {currentPlayer && currentPlayer.rank > TOP_ENTRIES && !isLoading && (
        <footer className={styles.currentPlayer}>
          <LeaderboardEntryRow
            as="div"
            content={content}
            currentPlayerName={currentPlayerName}
            entry={currentPlayer}
          />
        </footer>
      )}
    </>
  );
};

type LeaderboardEntryRowProps = {
  entry: LeaderboardEntry;
  currentPlayerName: string;
  content: LeaderboardContent;
  as?: 'li' | 'div';
};

const LeaderboardEntryRow = ({
  entry,
  currentPlayerName,
  content,
  as: Tag = 'li',
}: LeaderboardEntryRowProps) => {
  const isCurrentPlayer = entry.name === currentPlayerName;
  const rankClass =
    entry.rank <= 3 ? styles[`entry--top-${entry.rank}`] : '';

  return (
    <Tag
      className={[styles.entry, rankClass, isCurrentPlayer ? styles['entry--current'] : '']
        .filter(Boolean)
        .join(' ')}
    >
      <span className={[styles.rank, entry.rank <= 3 ? styles.rankTop : ''].filter(Boolean).join(' ')}>
        {entry.rank}
      </span>
      <span className={styles.avatar}>{entry.name.slice(0, 1).toUpperCase()}</span>
      <span className={styles.playerName}>
        {entry.displayName ?? entry.name}
        {isCurrentPlayer && <span className={styles.youBadge}>{content.youLabel}</span>}
      </span>
      <span className={styles.points}>
        {formatScore(entry.score)} <span>{content.pointsLabel}</span>
      </span>
    </Tag>
  );
};

export default LeaderboardEntries;
