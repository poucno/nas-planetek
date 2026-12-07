import type { ReactNode } from 'react';
import type { LeaderboardContent } from './leaderboardTypes';
import styles from './Leaderboards.module.css';

type LeaderboardHeaderProps = Pick<
  LeaderboardContent,
  'eyebrow' | 'title' | 'subtitle'
> & {
  action?: ReactNode;
};

const LeaderboardHeader = ({
  eyebrow,
  title,
  subtitle,
  action,
}: LeaderboardHeaderProps) => (
  <header className={styles.header}>
    <div className={styles.titleGroup}>
      <span className={styles.titleIcon} aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M8 4h8v3a4 4 0 0 1-8 0V4Z" />
          <path d="M8 5H5v2a3 3 0 0 0 3 3M16 5h3v2a3 3 0 0 1-3 3" />
          <path d="M12 11v5M9 20h6M10 16h4l.8 4H9.2L10 16Z" />
        </svg>
      </span>
      <div className={styles.titleText}>
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
    </div>
    {action}
  </header>
);

export default LeaderboardHeader;
