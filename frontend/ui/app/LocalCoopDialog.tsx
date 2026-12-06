'use client';

import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Modal } from '@nas-planetek/components';
import { gameText } from './gameText';
import {
  MAX_LOCAL_PLAYERS,
  MAX_LOCAL_ROUNDS,
  MIN_LOCAL_PLAYERS,
  MIN_LOCAL_ROUNDS,
  normalizeLocalPlayers,
} from './localCoop';
import styles from './LocalCoopDialog.module.css';

const text = gameText.localCoop;

type LocalCoopDialogProps = {
  isCoopEnabled: boolean;
  players: string[];
  rounds: number;
  hasLocalScores: boolean;
  onApply: (enabled: boolean, players: string[], rounds: number) => void;
  onResetLocalLeaderboard: () => void;
  onClose: () => void;
};

function LocalCoopDialog({
  isCoopEnabled,
  players,
  rounds,
  hasLocalScores,
  onApply,
  onResetLocalLeaderboard,
  onClose,
}: LocalCoopDialogProps) {
  const [enabledDraft, setEnabledDraft] = useState(isCoopEnabled);
  const [playersDraft, setPlayersDraft] = useState<string[]>(players);
  const [roundsDraft, setRoundsDraft] = useState(rounds);
  const id = useId();
  const titleId = `${id}-title`;

  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') onClose();
  };

  const updatePlayerName = (index: number, value: string) => {
    setPlayersDraft((prev) => prev.map((name, i) => (i === index ? value : name)));
  };

  const addPlayer = () => {
    if (playersDraft.length >= MAX_LOCAL_PLAYERS) return;
    setPlayersDraft((prev) => [...prev, text.playerPlaceholder(prev.length)]);
  };

  const removePlayer = (index: number) => {
    if (playersDraft.length <= MIN_LOCAL_PLAYERS) return;
    setPlayersDraft((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onApply(enabledDraft, normalizeLocalPlayers(playersDraft), roundsDraft);
    onClose();
  };

  return (
    <Modal isOpen className={styles.dialog}>
      <form role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={closeOnEscape} onSubmit={handleSubmit}>
        <button type="button" className={styles.close} aria-label={text.closeLabel} onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <p className={styles.eyebrow}>{text.eyebrow}</p>
        <h2 id={titleId} className={styles.title}>
          {text.title}
        </h2>
        <p className={styles.description}>{text.description}</p>

        <div className={styles.modeSwitch} role="group" aria-label={text.title}>
          <button
            type="button"
            className={`${styles.modeOption} ${!enabledDraft ? styles.modeOptionActive : ''}`}
            onClick={() => setEnabledDraft(false)}
          >
            {text.soloOption}
          </button>
          <button
            type="button"
            className={`${styles.modeOption} ${enabledDraft ? styles.modeOptionActive : ''}`}
            onClick={() => setEnabledDraft(true)}
          >
            {text.coopOption}
          </button>
        </div>

        {enabledDraft && (
          <div className={styles.playersSection}>
            <div className={styles.playersHeader}>
              <span className={styles.playersLabel}>{text.playersLabel}</span>
              <button
                type="button"
                className={styles.addPlayerButton}
                disabled={playersDraft.length >= MAX_LOCAL_PLAYERS}
                onClick={addPlayer}
              >
                {text.addPlayer}
              </button>
            </div>
            <div className={styles.playersList}>
              {playersDraft.map((player, index) => (
                <div key={index} className={styles.playerRow}>
                  <span className={styles.playerIndex}>{index + 1}.</span>
                  <input
                    type="text"
                    className={styles.playerInput}
                    maxLength={30}
                    placeholder={text.playerPlaceholder(index)}
                    value={player}
                    onChange={(e) => updatePlayerName(index, e.target.value)}
                    aria-label={text.playerPlaceholder(index)}
                  />
                  {playersDraft.length > MIN_LOCAL_PLAYERS && (
                    <button
                      type="button"
                      className={styles.removeButton}
                      aria-label={text.removePlayer}
                      onClick={() => removePlayer(index)}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className={styles.roundsRow}>
              <span className={styles.playersLabel}>{text.roundsLabel}</span>
              <div className={styles.stepper}>
                <button
                  type="button"
                  className={styles.stepButton}
                  aria-label={text.decreaseRounds}
                  disabled={roundsDraft <= MIN_LOCAL_ROUNDS}
                  onClick={() => setRoundsDraft((value) => Math.max(MIN_LOCAL_ROUNDS, value - 1))}
                >
                  −
                </button>
                <span className={styles.roundsValue}>{roundsDraft}</span>
                <button
                  type="button"
                  className={styles.stepButton}
                  aria-label={text.increaseRounds}
                  disabled={roundsDraft >= MAX_LOCAL_ROUNDS}
                  onClick={() => setRoundsDraft((value) => Math.min(MAX_LOCAL_ROUNDS, value + 1))}
                >
                  +
                </button>
              </div>
            </div>
          </div>
        )}

        <div className={styles.actions}>
          {hasLocalScores && (
            <button
              type="button"
              className={styles.resetButton}
              onClick={onResetLocalLeaderboard}
            >
              {text.resetLeaderboard}
            </button>
          )}
          <button type="submit" className={styles.saveButton}>
            {text.saveAndClose}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default LocalCoopDialog;
