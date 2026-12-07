import type { ReactNode } from 'react';
import styles from './PlayerScore.module.css';
import FloatingPanel from './FloatingPanel';
import { formatScore } from '../formatScore';

export type PlayerScoreProps = {
  name: ReactNode;
  points: number;
  pointsLabel: ReactNode;
  className?: string;
};

const PlayerScore = ({ name, points, pointsLabel, className }: PlayerScoreProps) => {
  return (
    <FloatingPanel position="top-right" className={className}>
      <aside className={styles.score}>
        <div className={styles.scoreHeader}>
          <span className={styles.playerName}>{name}</span>
        </div>

        <div className={styles.points}>
          <span className={styles.scoreLabel}>{pointsLabel}</span>
          <strong className={styles.scoreValue}>
            {formatScore(points)}
          </strong>
        </div>
      </aside>
    </FloatingPanel>
  );
};

export default PlayerScore;