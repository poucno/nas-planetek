import type { ReactNode } from 'react';
import styles from './PlayerScore.module.css';
import FloatingPanel from './FloatingPanel';
import { formatScore } from '../formatScore';

export type PlayerScoreProps = {
  points: number;
  pointsLabel: ReactNode;
  className?: string;
};

const PlayerScore = ({ points, pointsLabel, className }: PlayerScoreProps) => {
  return (
    <FloatingPanel position="top-right" className={className}>
      <aside className={styles.score}>
        <span className={styles.scoreLabel}>{pointsLabel}</span>
        <strong className={styles.scoreValue}>
          {formatScore(points)}
        </strong>
      </aside>
    </FloatingPanel>
  );
};

export default PlayerScore;