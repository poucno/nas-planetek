import { formatScore, GameButton } from '@nas-planetek/components';
import { gameText } from './gameText';
import styles from './LocalGameSummary.module.css';

type LocalGameSummaryProps = {
  players: readonly { name: string; points: number }[];
  onReplay: () => void;
  onHome: () => void;
};

const LocalGameSummary = ({ players, onReplay, onHome }: LocalGameSummaryProps) => {
  const sortedPlayers = [...players].sort(
    (first, second) => second.points - first.points || first.name.localeCompare(second.name),
  );
  const winningPoints = sortedPlayers[0]?.points ?? 0;
  const winners = sortedPlayers.filter((player) => player.points === winningPoints);

  const title =
    winners.length > 1
      ? gameText.localCoop.results.tie(winners.map(({ name }) => name).join(', '))
      : gameText.localCoop.results.winner(winners[0]?.name ?? '');

  return (
    <section className={styles.summary}>
      <p className={styles.eyebrow}>{gameText.localCoop.results.heading}</p>
      <h1 className={styles.title}>{title}</h1>

      <ol className={styles.players}>
        {sortedPlayers.map((player, index) => (
          <li
            key={player.name}
            className={[
              styles.player,
              player.points === winningPoints ? styles.winner : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <span className={styles.rank}>{index + 1}</span>
            <span className={styles.name}>{player.name}</span>
            <span className={styles.points}>
              {formatScore(player.points)} {gameText.leaderboard.pointsLabel}
            </span>
          </li>
        ))}
      </ol>

      <div className={styles.actions}>
        <GameButton type="new-game" label={gameText.results.replayLabel} onClick={onReplay} />
        <GameButton type="home" label={gameText.results.homeLabel} onClick={onHome} />
      </div>
    </section>
  );
};

export default LocalGameSummary;
