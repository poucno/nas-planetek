'use client';

import { useCallback, useEffect, useId, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Modal } from '@nas-planetek/components';
import { ApiError } from '@/api/api';
import { getUserProfile, updateProfileUsername } from '@/api/apiProfileService';
import type { AuthUser, UserProfile } from '@/api/types';
import { formatTime, gameText } from './gameText';
import { GAME_MODES } from './useGame';
import AppLoadingSpinner from './AppLoadingSpinner';
import styles from './ProfileDialog.module.css';

const text = gameText.profile;
const USERNAME_PATTERN = /^[\p{L}\p{N}_.-]{3,50}$/u;

const modeById = new Map(GAME_MODES.map((mode) => [mode.id, mode]));

const formatPlayedAt = (isoDate: string) =>
  new Intl.DateTimeFormat('sl-SI', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoDate));

const formatMemberSince = (isoDate: string) =>
  new Intl.DateTimeFormat('sl-SI', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(isoDate));

type ProfileDialogProps = {
  user: AuthUser;
  onClose: () => void;
  onUserUpdated: (user: AuthUser) => void;
};

function ProfileDialog({ user, onClose, onUserUpdated }: ProfileDialogProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [modeFilter, setModeFilter] = useState<number | 'all'>('all');
  const [expandedGameId, setExpandedGameId] = useState<string | null>(null);

  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [usernameDraft, setUsernameDraft] = useState(user.username);
  const [editError, setEditError] = useState<string | null>(null);
  const [isSavingUsername, setIsSavingUsername] = useState(false);

  const id = useId();
  const titleId = `${id}-title`;

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await getUserProfile();
      setProfile(data);
      setUsernameDraft(data.user.username);
    } catch (error) {
      setLoadError(error instanceof ApiError ? error.message : text.loadError);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') onClose();
  };

  const handleUsernameSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSavingUsername) return;

    const trimmed = usernameDraft.trim();
    if (!USERNAME_PATTERN.test(trimmed)) {
      setEditError(gameText.auth.errors.username);
      return;
    }

    if (trimmed === (profile?.user.username ?? user.username)) {
      setIsEditingUsername(false);
      setEditError(null);
      return;
    }

    setIsSavingUsername(true);
    setEditError(null);
    try {
      const updatedUser = await updateProfileUsername(trimmed);
      setProfile((prev) => (prev ? { ...prev, user: updatedUser } : prev));
      onUserUpdated(updatedUser);
      setIsEditingUsername(false);
    } catch (error) {
      setEditError(error instanceof ApiError ? error.message : gameText.auth.errors.unavailable);
    } finally {
      setIsSavingUsername(false);
    }
  };

  const activeUser = profile?.user ?? user;
  const filteredHistory =
    profile?.history.filter((entry) => modeFilter === 'all' || entry.gameModeId === modeFilter) ?? [];

  return (
    <Modal isOpen className={styles.dialog}>
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={closeOnEscape}>
        <button type="button" className={styles.close} aria-label={text.closeLabel} onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <header className={styles.header}>
          <p className={styles.eyebrow}>{text.eyebrow}</p>
          {isEditingUsername ? (
            <form className={styles.editForm} onSubmit={handleUsernameSave} noValidate>
              <input
                type="text"
                className={styles.editInput}
                value={usernameDraft}
                onChange={(e) => setUsernameDraft(e.target.value)}
                aria-label={gameText.auth.usernameLabel}
                autoFocus
              />
              <button type="submit" className={styles.saveButton} disabled={isSavingUsername}>
                {text.saveUsername}
              </button>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => {
                  setIsEditingUsername(false);
                  setUsernameDraft(activeUser.username);
                  setEditError(null);
                }}
              >
                {text.cancelEdit}
              </button>
            </form>
          ) : (
            <div className={styles.titleRow}>
              <h2 id={titleId} className={styles.title}>
                {activeUser.username}
              </h2>
              <button
                type="button"
                className={styles.editButton}
                onClick={() => {
                  setUsernameDraft(activeUser.username);
                  setEditError(null);
                  setIsEditingUsername(true);
                }}
              >
                {text.editUsername}
              </button>
            </div>
          )}
          {editError && (
            <p className={styles.editError} role="alert">
              {editError}
            </p>
          )}
          <p className={styles.meta}>
            {activeUser.email} · {text.memberSince(formatMemberSince(activeUser.createdAt))}
          </p>
        </header>

        <div className={styles.body}>
          {isLoading ? (
            <div className={styles.stateBox}>
              <AppLoadingSpinner label={text.loading} />
            </div>
          ) : loadError ? (
            <div className={styles.stateBox}>
              <p role="alert">{loadError}</p>
              <button type="button" className={styles.retryButton} onClick={() => void loadProfile()}>
                {text.retry}
              </button>
            </div>
          ) : (
            profile && (
              <>
                <div className={styles.statsGrid}>
                  <div className={styles.statCard}>
                    <span className={styles.statValue}>{profile.stats.totalGames}</span>
                    <span className={styles.statLabel}>{text.stats.gamesPlayed}</span>
                  </div>
                  <div className={styles.statCard}>
                    <span className={styles.statValue}>{profile.stats.totalScore.toLocaleString('sl-SI')}</span>
                    <span className={styles.statLabel}>{text.stats.totalScore}</span>
                  </div>
                  <div className={styles.statCard}>
                    <span className={styles.statValue}>{profile.stats.accuracyPercent}%</span>
                    <span className={styles.statLabel}>{text.stats.accuracy}</span>
                  </div>
                  <div className={styles.statCard}>
                    <span className={styles.statValue}>
                      {profile.stats.totalCorrectAnswers}/{profile.stats.totalQuestions}
                    </span>
                    <span className={styles.statLabel}>{text.stats.correctAnswers}</span>
                  </div>
                </div>

                {profile.stats.bestScores.length > 0 && (
                  <section className={styles.section}>
                    <h3 className={styles.sectionTitle}>{text.bestScoresTitle}</h3>
                    <div className={styles.bestScores}>
                      {profile.stats.bestScores.map((item) => {
                        const mode = modeById.get(item.gameModeId);
                        const isCountryGuess = mode?.kind === 'countryGuess';
                        return (
                          <div key={item.gameModeId} className={styles.bestScoreItem}>
                            <span className={styles.bestScoreMode}>
                              <span>{mode?.icon ?? '🌍'}</span>
                              <span>{mode?.name ?? `Način ${item.gameModeId}`}</span>
                            </span>
                            <span className={styles.bestScoreMeta}>
                              <span className={styles.bestScoreValue}>
                                {item.bestScore.toLocaleString('sl-SI')} / {item.maxScore.toLocaleString('sl-SI')}{' '}
                                {isCountryGuess ? text.hitsUnit : text.pointsUnit}
                              </span>
                              <span className={styles.bestScoreGames}>{text.gamesCount(item.gamesPlayed)}</span>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                <section className={styles.section}>
                  <h3 className={styles.sectionTitle}>{text.historyTitle}</h3>
                  {profile.history.length > 0 && (
                    <div className={styles.filterRow} role="group" aria-label={text.historyTitle}>
                      <button
                        type="button"
                        className={`${styles.filterChip} ${modeFilter === 'all' ? styles.filterChipActive : ''}`}
                        onClick={() => setModeFilter('all')}
                      >
                        {text.allModes}
                      </button>
                      {GAME_MODES.map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          className={`${styles.filterChip} ${modeFilter === mode.id ? styles.filterChipActive : ''}`}
                          onClick={() => setModeFilter(mode.id)}
                        >
                          {mode.icon} {mode.name}
                        </button>
                      ))}
                    </div>
                  )}

                  {profile.history.length === 0 ? (
                    <div className={styles.stateBox}>
                      <p>{text.emptyHistory}</p>
                    </div>
                  ) : filteredHistory.length === 0 ? (
                    <div className={styles.stateBox}>
                      <p>{text.emptyFilteredHistory}</p>
                    </div>
                  ) : (
                    <div className={styles.historyList}>
                      {filteredHistory.map((entry) => {
                        const mode = modeById.get(entry.gameModeId);
                        const isCountryGuess = mode?.kind === 'countryGuess';
                        const eraLabel = entry.era ? gameText.history.eras[entry.era] : null;
                        const isExpanded = expandedGameId === entry.id;
                        const hasDetails = entry.details !== null && entry.details.length > 0;

                        return (
                          <article key={entry.id} className={styles.historyItem}>
                            <div className={styles.historyTop}>
                              <div className={styles.historyMode}>
                                <span className={styles.historyIcon} aria-hidden="true">
                                  {mode?.icon ?? '🌍'}
                                </span>
                                <div>
                                  <span className={styles.historyModeName}>
                                    {mode?.name ?? `Način ${entry.gameModeId}`}
                                    {eraLabel ? ` · ${eraLabel}` : ''}
                                  </span>
                                  <span className={styles.historyDate}>
                                    {formatPlayedAt(entry.playedAt)}
                                    {entry.elapsedMs !== null ? ` · ${formatTime(entry.elapsedMs)}` : ''}
                                  </span>
                                </div>
                              </div>
                              <div className={styles.historyScoreBox}>
                                <span className={styles.historyScore}>
                                  {entry.score.toLocaleString('sl-SI')} / {entry.maxScore.toLocaleString('sl-SI')}{' '}
                                  {isCountryGuess ? text.hitsUnit : text.pointsUnit}
                                </span>
                                <span className={styles.historyAccuracy}>
                                  {entry.correctAnswers}/{entry.totalQuestions} pravilno
                                </span>
                              </div>
                            </div>

                            {hasDetails && (
                              <>
                                <button
                                  type="button"
                                  className={styles.detailsToggle}
                                  aria-expanded={isExpanded}
                                  onClick={() => setExpandedGameId(isExpanded ? null : entry.id)}
                                >
                                  {isExpanded ? text.hideDetails : text.showDetails}
                                </button>
                                {isExpanded && entry.details && (
                                  <div className={styles.detailsList}>
                                    {entry.details.map((detail, idx) => (
                                      <div key={`${entry.id}-${idx}`} className={styles.detailRow}>
                                        <div>
                                          <div className={styles.detailPrompt}>{detail.prompt}</div>
                                          <div className={styles.detailAnswers}>
                                            {text.yourAnswer}: {detail.submittedAnswer || '—'} · {text.correctAnswer}:{' '}
                                            {detail.correctAnswer}
                                          </div>
                                        </div>
                                        <span
                                          className={`${styles.detailPoints} ${
                                            detail.isCorrect ? styles.detailGood : styles.detailBad
                                          }`}
                                        >
                                          {isCountryGuess
                                            ? detail.isCorrect
                                              ? '✓'
                                              : '✕'
                                            : `${detail.pointsEarned} ${text.pointsUnit}`}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              </>
            )
          )}
        </div>
      </div>
    </Modal>
  );
}

export default ProfileDialog;
