'use client';

import { useEffect, useId, useState, type KeyboardEvent } from 'react';
import { Modal, formatScore } from '@nas-planetek/components';
import { ApiError } from '@/api/api';
import { getUserProfile } from '@/api/apiProfileService';
import type { AuthUser, UserProfile } from '@/api/types';
import { formatTime, gameText } from './gameText';
import { GAME_MODES } from './useGame';
import AccountSettings from './AccountSettings';
import AppLoadingSpinner from './AppLoadingSpinner';
import styles from './ProfileDialog.module.css';

const text = gameText.profile;
type Tab = 'overview' | 'history' | 'account';
const TABS: Tab[] = ['overview', 'history', 'account'];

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
  onLogout: () => void;
  onUserUpdated: (user: AuthUser) => void;
};

function ProfileDialog({ user, onClose, onLogout, onUserUpdated }: ProfileDialogProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [tab, setTab] = useState<Tab>('overview');
  const [modeFilter, setModeFilter] = useState<number | 'all'>('all');
  const [expandedGameId, setExpandedGameId] = useState<string | null>(null);

  const id = useId();
  const titleId = `${id}-title`;

  useEffect(() => {
    let isCancelled = false;
    getUserProfile()
      .then((data) => {
        if (isCancelled) return;
        setProfile(data);
        setLoadError(null);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (isCancelled) return;
        setLoadError(error instanceof ApiError ? error.message : text.loadError);
        setIsLoading(false);
      });
    return () => {
      isCancelled = true;
    };
  }, [reloadKey]);

  const retryLoad = () => {
    setIsLoading(true);
    setLoadError(null);
    setReloadKey((key) => key + 1);
  };

  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') onClose();
  };

  const moveTab = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const offset = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (offset === 0) return;
    event.preventDefault();
    const next = TABS[(index + offset + TABS.length) % TABS.length];
    setTab(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  };

  const filteredHistory =
    profile?.history.filter((entry) => modeFilter === 'all' || entry.gameModeId === modeFilter) ?? [];

  return (
    <Modal isOpen className={styles.dialog}>
      <div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={closeOnEscape}
      >
        <button type="button" className={styles.close} aria-label={text.closeLabel} onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <header className={styles.header}>
          <div className={styles.avatar} aria-hidden="true">
            {Array.from(user.username)[0]?.toUpperCase()}
          </div>
          <div className={styles.identity}>
            <p className={styles.eyebrow}>{text.eyebrow}</p>
            <h2 id={titleId} className={styles.title}>
              {user.username}
            </h2>
            <p className={styles.meta}>
              {user.email} · {text.memberSince(formatMemberSince(user.createdAt))}
            </p>
          </div>
        </header>

        <div className={styles.tabs} role="tablist" aria-label={text.tabsLabel}>
          {TABS.map((item, index) => (
            <button
              key={item}
              type="button"
              role="tab"
              id={`${id}-tab-${item}`}
              aria-selected={tab === item}
              aria-controls={`${id}-panel`}
              tabIndex={tab === item ? 0 : -1}
              className={`${styles.tab} ${tab === item ? styles.tabActive : ''}`}
              onClick={() => setTab(item)}
              onKeyDown={(event) => moveTab(event, index)}
            >
              {text.tabs[item]}
            </button>
          ))}
        </div>

        <div
          className={styles.body}
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${tab}`}
        >
          {tab === 'account' ? (
            <AccountSettings user={user} onUserUpdated={onUserUpdated} onLogout={onLogout} />
          ) : isLoading ? (
            <div className={styles.stateBox}>
              <AppLoadingSpinner label={text.loading} />
            </div>
          ) : loadError ? (
            <div className={styles.stateBox}>
              <p role="alert">{loadError}</p>
              <button type="button" className={styles.retryButton} onClick={retryLoad}>
                {text.retry}
              </button>
            </div>
          ) : (
            profile && (
              <>
                {tab === 'overview' && (
                  <>
                    <div className={styles.statsGrid}>
                      <div className={styles.statCard}>
                        <span className={styles.statValue}>{profile.stats.totalGames}</span>
                        <span className={styles.statLabel}>{text.stats.gamesPlayed}</span>
                      </div>
                      <div className={styles.statCard}>
                        <span className={styles.statValue}>{formatScore(profile.stats.totalScore)}</span>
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
                                    {formatScore(item.bestScore)} / {formatScore(item.maxScore)}{' '}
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

                  </>
                )}

                {tab === 'history' && (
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
                                    {formatScore(entry.score)} / {formatScore(entry.maxScore)}{' '}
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
                )}
              </>
            )
          )}
        </div>
      </div>
    </Modal>
  );
}

export default ProfileDialog;
