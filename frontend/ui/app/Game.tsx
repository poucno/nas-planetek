'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type {
  EuropeMapClickEvent,
  EuropeMapDisplay,
  EuropeMapRefHandle,
  QuestionFeedback,
} from '@nas-planetek/components';
import {
  Card,
  CardsModal,
  CountryGuessPanel,
  FloatingPanel,
  formatScore,
  GameButton,
  GameplayInstructions,
  HistoryMapLegend,
  Leaderboards,
  LoadingSpinner,
  Overlay,
  PlayerScore,
  QuestionPanel,
  ResultSummary,
} from '@nas-planetek/components';
import type {
  EuropeMapHistory,
  HistoryMapSliceData,
  HistoryZone,
  LeaderboardContent,
  LeaderboardEntry as ComponentLeaderboardEntry,
  QuestionResultReview,
  ResultSummaryContent,
} from '@nas-planetek/components';
import { getBundledMapGeoData } from '@/api/mapGeoData';
import {
  getHistoryMapLand,
  getHistoryMapPlaces,
  getHistoryMapRivers,
  getHistoryMapSlice,
  HISTORY_MAP_ATTRIBUTION,
} from '@/api/historyMapData';
import { historyLegendZones } from '@/api/historyLegend';
import { ApiError } from '@/api/api';
import { checkHistoryAnswer, getHistoryQuestions } from '@/api/apiHistoryService';
import { saveGameResult } from '@/api/apiProfileService';
import { QuestionType, type HistoryAnswer, type HistoryEra, type HistoryMapSliceId } from '@/api/types';
import {
  checkCountryGuess,
  createCountryGuessGame,
  finishCountryGuessGame,
  pauseCountryGuessGame,
  resumeCountryGuessGame,
  skipCountry,
} from '@/service/countryGuessService';
import { checkQuestionAnswer, getLeaderboard, getQuestionsForType } from '@/service/questionsService';
import { formatCoordinates, formatPlaceName, formatTime, gameText } from './gameText';
import { useCompactViewport } from './useCompactViewport';
import { GAME_MODES, HISTORY_MODE, type GameData, type GameMode, type GamePhase, type QuestionResult, useGame } from './useGame';
import { useTheme } from './useTheme';
import { useAuth } from './useAuth';
import AccountControls from './AccountControls';
import AppLoadingSpinner from './AppLoadingSpinner';
import AuthDialog from './AuthDialog';
import HistoryQuestionPanel from './HistoryQuestionPanel';
import LocalCoopDialog from './LocalCoopDialog';
import ProfileDialog from './ProfileDialog';
import {
  DEFAULT_LOCAL_ROUNDS,
  defaultLocalPlayers,
  getLocalPlayerScores,
  toLocalLeaderboardEntries,
  upsertLocalScore,
  type LocalLeaderboardsByMode,
} from './localCoop';
import styles from './page.module.css';

const EuropeMap = dynamic(() => import('./EuropeMapClient'), { ssr: false });

import { LngLat as MapLngLat, Marker, setWorkerUrl } from 'maplibre-gl';
setWorkerUrl('maplibre-gl-worker.mjs');

const LEADERBOARD_CONTENT: LeaderboardContent = {
  ...gameText.leaderboard,
};

const LOCAL_LEADERBOARD_CONTENT: LeaderboardContent = {
  ...LEADERBOARD_CONTENT,
  ...gameText.localCoop.leaderboard,
};

const RESULT_SUMMARY_CONTENT: ResultSummaryContent = {
  ...gameText.results,
  correctAnswerLabel: (answer) => gameText.results.correctAnswerLabel(String(answer)),
};
const COUNTRY_GUESS_SUMMARY_CONTENT: ResultSummaryContent = {
  ...RESULT_SUMMARY_CONTENT,
  ...gameText.countryGuess.results,
};
const LEADERBOARD_TABS = GAME_MODES.map(({ id, name }) => ({
  id: String(id),
  label: name,
}));

const maxPointsPerQuestion = 1000;
const pointsPerCountryHit = 1;
const STOPWATCH_INTERVAL_MS = 100;
const DEFAULT_DISPLAY: EuropeMapDisplay = { country: true };
const HISTORY_ERAS: HistoryEra[] = ['ww1', 'ww2'];

const COUNTRY_TO_GEOJSON: Record<string, string[]> = {
  Albanija: ['Albania'],
  Andora: ['Andorra'],
  Avstrija: ['Austria'],
  Belgija: ['Belgium'],
  Belorusija: ['Belarus'],
  Bolgarija: ['Bulgaria'],
  'Bosna in Hercegovina': ['Bosnia and Herzegovina'],
  Ciper: ['Cyprus', 'Northern Cyprus', 'Cyprus No Mans Area'],
  'Črna gora': ['Montenegro'],
  Češka: ['Czechia'],
  Danska: ['Denmark'],
  Estonija: ['Estonia'],
  Finska: ['Finland'],
  Francija: ['France'],
  Grčija: ['Greece'],
  Hrvaška: ['Croatia'],
  Irska: ['Ireland'],
  Islandija: ['Iceland'],
  Italija: ['Italy'],
  Kosovo: ['Kosovo'],
  Latvija: ['Latvia'],
  Lihtenštajn: ['Liechtenstein'],
  Litva: ['Lithuania'],
  Luksemburg: ['Luxembourg'],
  Madžarska: ['Hungary'],
  Malta: ['Malta'],
  Moldavija: ['Moldova'],
  Monako: ['Monaco'],
  Nemčija: ['Germany'],
  Nizozemska: ['Netherlands'],
  Norveška: ['Norway'],
  Poljska: ['Poland'],
  Portugalska: ['Portugal'],
  Romunija: ['Romania'],
  Rusija: ['Russia'],
  'San Marino': ['San Marino'],
  'Severna Makedonija': ['North Macedonia'],
  Slovaška: ['Slovakia'],
  Slovenija: ['Slovenia'],
  Srbija: ['Republic of Serbia'],
  Španija: ['Spain'],
  Švedska: ['Sweden'],
  Švica: ['Switzerland'],
  Turčija: ['Turkey'],
  Ukrajina: ['Ukraine'],
  Vatikan: ['Vatican'],
  'Združeno kraljestvo': ['United Kingdom'],
};

// Europe map shipped with the app, it never changes at runtime
const geojson = getBundledMapGeoData();
const historyLand = getHistoryMapLand();
const historyRivers = getHistoryMapRivers();
const historyPlaces = getHistoryMapPlaces();

const HISTORY_ZONE_IDS: HistoryZone[] = ['de', 'it', 'hu', 'ndh'];

const HISTORY_LEGEND_LABELS = {
  border: gameText.history.legend.border,
  occupation: gameText.history.legend.occupation,
  front: gameText.history.legend.front,
  compare: gameText.history.legend.switcher,
  schematic: gameText.history.legend.schematic,
  attribution: gameText.history.legend.attribution,
};

/** Review block of one answered question, shown after the round. */
const reviewFor = (review: QuestionResult['review'] | undefined): QuestionResultReview | undefined =>
  review && {
    placeLabel: gameText.results.placeLabel,
    place: review.place,
    explanationLabel: gameText.results.explanationLabel,
    explanation: review.explanation,
    significanceLabel: gameText.results.significanceLabel,
    significance: review.significance,
    sourcesLabel: gameText.results.sourcesLabel,
    sources: review.sources,
  };

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : gameText.errors.unknown);
const historyErrorMessage = (error: unknown) => error instanceof ApiError ? error.message : gameText.history.retry;

const formatDistance = (distanceKm: number) =>
  distanceKm < 1
    ? `${Math.round(distanceKm * 1000)} m`
    : `${Math.round(distanceKm)} km`;

function Game() {
  const [game, dispatch] = useGame();
  const auth = useAuth();
  const { theme } = useTheme();
  const [isLocalCoop, setIsLocalCoop] = useState(false);
  const [isLocalCoopOpen, setIsLocalCoopOpen] = useState(false);
  const [localPlayers, setLocalPlayers] = useState<string[]>(defaultLocalPlayers);
  const [localRoundsTotal, setLocalRoundsTotal] = useState(DEFAULT_LOCAL_ROUNDS);
  const [localLeaderboards, setLocalLeaderboards] = useState<LocalLeaderboardsByMode>({});
  const activeLocalPlayerIndex = game.questionIndex % localPlayers.length;
  const currentPlayer = isLocalCoop
    ? (localPlayers[activeLocalPlayerIndex] ?? gameText.playerName)
    : (auth.user?.username ?? gameText.playerName);
  const localPlayerScores = getLocalPlayerScores(localPlayers, game.questionResults, game.questionIndex);
  const mapRef = useRef<EuropeMapRefHandle>(null);
  const gameStateRef = useRef(game.phase);
  const selectedMarker = useRef<Marker | null>(null);
  const checkingAnswer = useRef(false);
  const modeRequestId = useRef(0);
  const answerRequestId = useRef(0);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [isMapMountReady, setIsMapMountReady] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isStopConfirmOpen, setIsStopConfirmOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isChoosingHistoryEra, setIsChoosingHistoryEra] = useState(false);
  const [isHistorySubmitting, setIsHistorySubmitting] = useState(false);
  const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState(0);
  const savedResultRef = useRef(false);
  const [leaderboardData, setLeaderboardData] = useState<{
    modeId: number;
    entries: ComponentLeaderboardEntry[];
  } | null>(null);
  const [leaderboardModeId, setLeaderboardModeId] = useState(GAME_MODES[0].id);
  const [loadingLeaderboardModeId, setLoadingLeaderboardModeId] = useState<
    number | null
  >(GAME_MODES[0].id);
  const leaderboardRequestId = useRef(0);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
  const gameState = game.phase;
  const display = game.activeMode?.display ?? DEFAULT_DISPLAY;
  const leaderboards =
    leaderboardData?.modeId === leaderboardModeId
      ? leaderboardData.entries
      : [];
  const isLoadingLeaderboards =
    loadingLeaderboardModeId === leaderboardModeId;
  const activeLeaderboardError =
    loadingLeaderboardModeId === null ? leaderboardError : null;
  const currentQuestion = game.questions[game.questionIndex];
  const currentResult = game.questionResults[game.questionIndex];
  const isAnswerSubmitted = currentResult !== undefined;
  const feedback = game.answerFeedbacks[game.questionIndex];
  const isQuizComplete = game.phase === 'completed';
  const isPaused = game.phase === 'paused';
  const isModalOpen = game.phase === 'selecting' || isPaused;
  const isReadyToStart = game.phase === 'ready' && !isHelpOpen && isMapLoaded;
  const isCountryGuess = game.activeMode?.kind === 'countryGuess';
  const isHistory = game.activeMode?.kind === 'history';
  const historyQuestion = isHistory && currentQuestion && 'kind' in currentQuestion ? currentQuestion : null;
  const isCompactViewport = useCompactViewport();
  const historyMapView = historyQuestion?.map ?? null;
  const activeHistorySliceId: HistoryMapSliceId | null =
    historyMapView ? (game.historySlice ?? historyMapView.slice) : null;
  const historySlice: HistoryMapSliceData | null = activeHistorySliceId
    ? getHistoryMapSlice(activeHistorySliceId)
    : null;
  const historySlices: HistoryMapSliceData[] = historySlice ? [historySlice] : [];
  const historyMap: EuropeMapHistory | undefined =
    historySlice && historyMapView
      ? {
          slices: historySlices,
          activeSliceId: historySlice.id,
          highlightIds: game.historyHighlightIds,
          rivers: historyRivers,
          places: historyPlaces,
          // Imena držav, mest, območij in fronte razkrijemo šele po oddaji odgovora
          showLabels: game.historyFeedback !== null,
          attribution: HISTORY_MAP_ATTRIBUTION.text,
        }
      : undefined;
  const historyZones = HISTORY_ZONE_IDS.filter((zone) =>
    (historySlice?.overlays.features ?? []).some(({ properties }) => properties?.zone === zone),
  ).map((zone) => ({ zone, label: gameText.history.zones[zone] }));
  const historyHasFront = (historySlice?.overlays.features ?? []).some(
    ({ properties }) => properties?.kind === 'front',
  );
  // Shematsko prikazana območja (brez pripadnosti dokumentiranemu območju) imajo črtkano obrobo
  const historyHasSchematicArea = (historySlice?.overlays.features ?? []).some(
    ({ properties }) => properties?.kind === 'occupation' && !properties?.zone,
  );
  const historySliceOptions = historyMapView
    ? [historyMapView.slice, historyMapView.compareSlice]
        .filter((slice, index, list): slice is HistoryMapSliceId =>
          Boolean(slice) && list.indexOf(slice) === index)
        .map((slice) => ({ id: slice, label: getHistoryMapSlice(slice).date }))
    : [];
  const historyLegend = historySlice ? (
    <HistoryMapLegend
      slices={historySliceOptions}
      activeSliceId={historySlice.id}
      onSelectSlice={(sliceId) => dispatch({ type: 'historySlice', slice: sliceId as HistoryMapSliceId })}
      date={historySlice.date}
      caption={historySlice.caption}
      borderNote={historySlice.borderNote}
      zones={historyLegendZones(historyZones, game.historyFeedback !== null)}
      hasSchematicArea={historyHasSchematicArea}
      hasFront={historyHasFront}
      labelsNote={
        game.historyFeedback ? gameText.history.legend.labelsShown : gameText.history.legend.labelsHidden
      }
      labels={HISTORY_LEGEND_LABELS}
      attribution={HISTORY_MAP_ATTRIBUTION}
    />
  ) : null;
  const isCountryGuessRunning = isCountryGuess && game.phase === 'started';
  const highlightedCountries =
    (isCountryGuessRunning || (isCountryGuess && isPaused)) && currentQuestion && 'mapCountries' in currentQuestion
      ? currentQuestion.mapCountries
      : null;
  const lastResult = game.questionResults[game.questionResults.length - 1];
  const notices = [isLocalCoop ? null : activeLeaderboardError, game.error].filter(
    (notice): notice is string => notice !== null,
  );

  useEffect(() => {
    gameStateRef.current = game.phase;
  }, [game.phase]);

  // Vsak zgodovinski nalog odpre svoj datirani prerez in približa obravnavano območje
  useEffect(() => {
    if (!historyMapView) return;
    dispatch({ type: 'historySlice', slice: historyMapView.slice });
    if (!isMapLoaded) return;
    mapRef.current?.focusHistory(historyMapView.center, historyMapView.zoom);
  }, [historyMapView, isMapLoaded, dispatch]);

  const clearMap = () => {
    selectedMarker.current = null;
    mapRef.current?.clear();
  };

  const resetGame = (phase: GamePhase) => {
    modeRequestId.current += 1;
    answerRequestId.current += 1;
    checkingAnswer.current = false;
    savedResultRef.current = false;
    setIsHistorySubmitting(false);
    clearMap();
    dispatch({ type: 'reset', phase });
  };

  const start = () => {
    dispatch({ type: 'error', message: null });
    dispatch({ type: 'phase', phase: 'selecting' });
  };

  const back = () => {
    resetGame(isChoosingHistoryEra ? 'selecting' : 'ready');
    setIsChoosingHistoryEra(false);
  };
  const stop = () => {
    if (isCountryGuess) {
      void finishCountryGuess();
      return;
    }
    resetGame('ready');
  };
  const newGame = () => resetGame('selecting');
  const pause = async () => {
    dispatch({ type: 'phase', phase: 'paused' });
    if (!game.countryGuessGameId) return;
    try {
      await pauseCountryGuessGame(game.countryGuessGameId);
    } catch (error) {
      dispatch({ type: 'error', message: gameText.errors.updateGame(errorMessage(error)) });
    }
  };
  const resume = async () => {
    try {
      if (game.countryGuessGameId) {
        await resumeCountryGuessGame(game.countryGuessGameId);
      }
      dispatch({ type: 'error', message: null });
      dispatch({ type: 'phase', phase: 'started' });
    } catch (error) {
      dispatch({ type: 'error', message: gameText.errors.updateGame(errorMessage(error)) });
    }
  };

  const selectMode = async (mode: GameMode, era?: HistoryEra) => {
    resetGame('selecting');
    if (mode.kind === 'history' && !era) {
      setIsChoosingHistoryEra(true);
      return;
    }
    const requestId = ++modeRequestId.current;
    dispatch({ type: 'loading', modeId: mode.id });
    try {
      const countryGuessGame = mode.kind === 'countryGuess' ? await createCountryGuessGame() : null;
      let questions: GameData['questions'] = era
        ? await getHistoryQuestions(era)
        : mode.kind === 'map' ? await getQuestionsForType(mode.type) : countryGuessGame?.questions ?? [];
      if (isLocalCoop) {
        if (mode.kind === 'map' && localRoundsTotal > questions.length) {
          const extra = await getQuestionsForType(mode.type);
          const seen = new Set(questions.map((q) => q.id));
          questions = [...questions, ...extra.filter((q) => !seen.has(q.id))];
        }
        questions = questions.slice(0, localRoundsTotal);
      }
      if (requestId !== modeRequestId.current) return;
      if (questions.length === 0) {
        dispatch({ type: 'error', message: era ? gameText.history.noQuestions : gameText.errors.noQuestions });
        return;
      }
      setIsChoosingHistoryEra(false);
      savedResultRef.current = false;
      dispatch({ type: 'modeLoaded', mode, questions, countryGuessGameId: countryGuessGame?.id, historyEra: era });
    } catch (error) {
      if (requestId === modeRequestId.current) {
        dispatch({
          type: 'error',
          message: gameText.errors.loadQuestions(era ? historyErrorMessage(error) : errorMessage(error)),
        });
      }
    } finally {
      if (requestId === modeRequestId.current) {
        dispatch({ type: 'loading', modeId: null });
      }
    }
  };

  const selectMapLocation = (data: EuropeMapClickEvent) => {
    if (game.phase !== 'started' || isCountryGuess || isAnswerSubmitted || checkingAnswer.current) {
      return;
    }
    if (isHistory && historyQuestion?.kind !== 'location') return;

    const point = isHistory ? data.lngLat.wrap() : data.lngLat;
    const coordinates = { lng: point.lng, lat: point.lat };
    const answer = isHistory ? formatCoordinates(coordinates) : formatPlaceName(data.city, data.country, coordinates);
    if (selectedMarker.current) {
      mapRef.current?.remove(selectedMarker.current);
    }
    selectedMarker.current = mapRef.current?.addMarker(point) ?? null;
    dispatch({ type: 'selectAnswer', coordinates, answer });
  };

  const submitAnswer = async (answer: string) => {
    if (
      game.phase !== 'started' ||
      !currentQuestion ||
      !('fact' in currentQuestion) ||
      !game.selectedCoordinates ||
      !answer ||
      isAnswerSubmitted ||
      checkingAnswer.current
    ) {
      return;
    }

    checkingAnswer.current = true;
    const requestId = ++answerRequestId.current;
    dispatch({ type: 'error', message: null });
    try {
      const result = await checkQuestionAnswer({
        questionId: currentQuestion.id,
        answer: game.selectedCoordinates,
      });
    if (requestId !== answerRequestId.current) return;

  const correctLocation = new MapLngLat(
    result.correctAnswer.lng,
    result.correctAnswer.lat,
  );

  const guessedLocation = selectedMarker.current?.getLngLat();

  if (guessedLocation) {
    mapRef.current?.addDottedLine(guessedLocation, correctLocation);
  }

  mapRef.current?.showAnswerLocation(correctLocation);
  mapRef.current?.addAnswerMarker(correctLocation);

  const distance = result.distanceKm;
  const distanceLabel = formatDistance(distance);

  const locationName =
    currentQuestion.locationName ??
    currentQuestion.prompt.replace(/^Poišči\s+/i, '').trim();

  mapRef.current?.addAnswerPopup(
    correctLocation,
    locationName,
    currentQuestion.fact,
    distanceLabel,
    result.correctness === 'yes'
      ? 'good'
      : result.correctness === 'partially'
        ? 'medium'
        : 'far',
  );

      const answerFeedback: QuestionFeedback =
        result.correctness === 'yes' ? 'correct' : result.correctness === 'partially' ? 'close' : 'incorrect';
      const questionResult: QuestionResult = {
        prompt: currentQuestion.prompt,
        submittedAnswer: answer,
        correctAnswer: formatCoordinates(result.correctAnswer),
        isCorrect: result.correctness === 'yes',
        pointsEarned: result.points,
        quality:
          result.correctness === 'yes'
            ? 'good'
            : result.correctness === 'partially'
              ? 'medium'
              : 'bad',
        distanceKm: result.distanceKm,
      };
      dispatch({
        type: 'submitAnswer',
        feedback: answerFeedback,
        result: questionResult,
      });
    } catch (error) {
      if (requestId === answerRequestId.current) {
        dispatch({
          type: 'error',
          message: gameText.errors.checkAnswer(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === answerRequestId.current) {
        checkingAnswer.current = false;
      }
    }
  };

  const submitHistoryAnswer = async () => {
    if (game.phase !== 'started' || !historyQuestion || isAnswerSubmitted || checkingAnswer.current) return;

    let answer: HistoryAnswer;
    let submittedAnswer: string;
    if (historyQuestion.kind === 'location') {
      if (!game.selectedCoordinates) return;
      answer = { kind: 'location', coordinates: game.selectedCoordinates };
      submittedAnswer = formatCoordinates(game.selectedCoordinates);
    } else if (historyQuestion.kind === 'interpretation') {
      const [optionId] = game.selectedHistoryOptions;
      if (!optionId) return;
      answer = { kind: 'interpretation', optionId };
      submittedAnswer = historyQuestion.options.find(({ id }) => id === optionId)?.label ?? '';
    } else {
      if (game.selectedHistoryOptions.length === 0) return;
      answer = { kind: 'participants', optionIds: game.selectedHistoryOptions };
      submittedAnswer = historyQuestion.options
        .filter(({ id }) => game.selectedHistoryOptions.includes(id))
        .map(({ label }) => label)
        .join(', ');
    }

    checkingAnswer.current = true;
    setIsHistorySubmitting(true);
    const requestId = ++answerRequestId.current;
    dispatch({ type: 'error', message: null });
    try {
      const result = await checkHistoryAnswer(historyQuestion.id, answer);
      if (requestId !== answerRequestId.current) return;

      if (result.kind === 'location') {
        const correctLocation = new MapLngLat(result.correctAnswer.lng, result.correctAnswer.lat);
        const guessedLocation = selectedMarker.current?.getLngLat();
        if (guessedLocation) mapRef.current?.addDottedLine(guessedLocation, correctLocation);
        mapRef.current?.showAnswerLocation(correctLocation);
        mapRef.current?.addAnswerMarker(correctLocation);
      }

      // Po oddaji se karta prestavi na prerez z označbami, ki utemeljujejo odgovor
      mapRef.current?.focusHistory(result.reveal.center, result.reveal.zoom);

      const correct = result.correctness === 'yes';
      const partial = result.correctness === 'partially';
      dispatch({
        type: 'submitAnswer',
        feedback: correct ? 'correct' : partial ? 'close' : 'incorrect',
        historyFeedback: result,
        result: {
          prompt: historyQuestion.prompt,
          submittedAnswer,
          correctAnswer: result.answerLabel,
          isCorrect: correct,
          pointsEarned: result.points,
          quality: correct ? 'good' : partial ? 'medium' : 'bad',
          distanceKm: result.kind === 'location' ? result.distanceKm : undefined,
          review: {
            place: result.answerLabel,
            explanation: result.explanation,
            significance: result.significance,
            sources: result.sources,
          },
        },
      });
    } catch (error) {
      if (requestId === answerRequestId.current) {
        dispatch({ type: 'error', message: gameText.errors.checkAnswer(historyErrorMessage(error)) });
      }
    } finally {
      if (requestId === answerRequestId.current) {
        checkingAnswer.current = false;
        setIsHistorySubmitting(false);
      }
    }
  };

  const nextQuestion = () => {
    if (!isAnswerSubmitted || checkingAnswer.current) return;
    if (game.questionIndex === game.questions.length - 1) {
      if (isHistory) clearMap();
      dispatch({ type: 'phase', phase: 'completed' });
      return;
    }
    clearMap();
    dispatch({ type: 'nextQuestion' });
  };

  const showCountryGuessResult = async (gameId: string, requestId: number) => {
    const result = await finishCountryGuessGame(gameId);
    if (requestId !== answerRequestId.current) return;
    dispatch({
      type: 'countryGuessFinished',
      hits: result.hits,
      elapsedMs: result.elapsedMs,
      questionResults: result.rounds.map((round) => ({
        prompt: gameText.countryGuess.prompt,
        submittedAnswer: round.submittedAnswer
          ? gameText.countryGuess.submittedAnswer(round.submittedAnswer)
          : gameText.countryGuess.skippedAnswer,
        correctAnswer: round.correctAnswer,
        isCorrect: round.isCorrect,
        pointsEarned: round.isCorrect ? pointsPerCountryHit : 0,
        quality: round.isCorrect ? 'good' : 'bad',
      })),
    });
  };

  // Brez odgovora je to preskok države
  const answerCountryGuess = async (answer?: string) => {
    const gameId = game.countryGuessGameId;
    if (!isCountryGuessRunning || !gameId || !currentQuestion || checkingAnswer.current) return;

    checkingAnswer.current = true;
    const requestId = ++answerRequestId.current;
    dispatch({ type: 'error', message: null });
    try {
      const round = { gameId, questionId: currentQuestion.id };
      const result = answer ? await checkCountryGuess({ ...round, answer }) : await skipCountry(round);
      if (requestId !== answerRequestId.current) return;

      // Napačen poskus ne konča vprašanja; igralec lahko poskuša znova ali gre naprej
      if (answer && !result.isCorrect) {
        dispatch({ type: 'wrongGuess', answer });
        return;
      }

      dispatch({
        type: 'submitAnswer',
        feedback: result.isCorrect ? 'correct' : 'incorrect',
        result: {
          prompt: currentQuestion.prompt,
          submittedAnswer: answer ?? '',
          correctAnswer: result.correctAnswer ?? '',
          isCorrect: result.isCorrect,
          pointsEarned: result.isCorrect ? pointsPerCountryHit : 0,
          quality: result.isCorrect ? 'good' : 'bad',
        },
      });
      if (result.finished || (isLocalCoop && game.questionIndex >= game.questions.length - 1)) {
        await showCountryGuessResult(gameId, requestId);
      } else {
        dispatch({ type: 'nextQuestion' });
      }
    } catch (error) {
      if (requestId === answerRequestId.current) {
        dispatch({
          type: 'error',
          message: gameText.errors.checkAnswer(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === answerRequestId.current) {
        checkingAnswer.current = false;
      }
    }
  };

  const finishCountryGuess = async () => {
    const gameId = game.countryGuessGameId;
    if (!gameId || checkingAnswer.current) return;

    checkingAnswer.current = true;
    const requestId = ++answerRequestId.current;
    dispatch({ type: 'error', message: null });
    try {
      await showCountryGuessResult(gameId, requestId);
    } catch (error) {
      if (requestId === answerRequestId.current) {
        dispatch({
          type: 'error',
          message: gameText.errors.updateGame(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === answerRequestId.current) {
        checkingAnswer.current = false;
      }
    }
  };

  useEffect(() => {
    if (!isCountryGuessRunning) return;
    let lastTick = Date.now();
    const interval = setInterval(() => {
      const now = Date.now();
      dispatch({ type: 'tick', milliseconds: now - lastTick });
      lastTick = now;
    }, STOPWATCH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [isCountryGuessRunning, dispatch]);

  useEffect(() => {
    mapRef.current?.highlightCountries(highlightedCountries);
  }, [highlightedCountries]);

  const isLandmarks =
    game.activeMode?.kind === 'map' && game.activeMode.type === QuestionType.LANDMARKS;
  const landmarkCountries =
    isLandmarks && game.phase === 'started' && currentQuestion
      ? (COUNTRY_TO_GEOJSON[currentQuestion.hint] ?? null)
      : null;

  useEffect(() => {
    if (landmarkCountries) {
      mapRef.current?.focusCountries(landmarkCountries);
    }
  }, [landmarkCountries]);

  useEffect(() => {
    if (isLocalCoop) return;
    const requestId = ++leaderboardRequestId.current;

    void getLeaderboard(leaderboardModeId)
      .then((entries) => {
        if (requestId === leaderboardRequestId.current) {
          setLeaderboardData({ modeId: leaderboardModeId, entries });
        }
      })
      .catch((error: unknown) => {
        if (requestId === leaderboardRequestId.current) {
          setLeaderboardError(
            gameText.errors.leaderboardUnavailable(errorMessage(error)),
          );
        }
      })
      .finally(() => {
        if (requestId === leaderboardRequestId.current) {
          setLoadingLeaderboardModeId(null);
        }
      });

    return () => {
      if (requestId === leaderboardRequestId.current) {
        leaderboardRequestId.current += 1;
      }
    };
  }, [isLocalCoop, leaderboardModeId, leaderboardRefreshKey]);

  useEffect(() => {
    if (
      game.phase !== 'completed' ||
      !game.activeMode ||
      game.questions.length === 0 ||
      savedResultRef.current
    ) {
      return;
    }

    const modeId = game.activeMode.id;
    const isGuessMode = game.activeMode.kind === 'countryGuess';

    if (isLocalCoop) {
      savedResultRef.current = true;
      setLocalLeaderboards((prev) => {
        let next = prev;
        localPlayers.forEach((playerName, playerIndex) => {
          const playerScore = game.questionResults.reduce(
            (sum, result, resultIndex) =>
              resultIndex % localPlayers.length === playerIndex ? sum + result.pointsEarned : sum,
            0,
          );
          next = upsertLocalScore(next, modeId, playerName, playerScore);
        });
        return next;
      });
      setLeaderboardModeId(modeId);
      return;
    }

    if (!auth.user) return;

    savedResultRef.current = true;
    const maxScore = game.questions.length * (isGuessMode ? pointsPerCountryHit : maxPointsPerQuestion);

    void saveGameResult({
      gameModeId: modeId,
      era: game.historyEra ?? undefined,
      score: game.points,
      maxScore,
      correctAnswers: game.correctAnswers,
      totalQuestions: game.questions.length,
      elapsedMs: isGuessMode ? game.elapsedMs : undefined,
      details: game.questionResults.map((result) => ({
        prompt: result.prompt,
        submittedAnswer: result.submittedAnswer,
        correctAnswer: result.correctAnswer,
        isCorrect: result.isCorrect,
        pointsEarned: result.pointsEarned,
        ...(result.distanceKm !== undefined ? { distanceKm: result.distanceKm } : {}),
      })),
    })
      .then(() => {
        setLeaderboardModeId(modeId);
        setLoadingLeaderboardModeId(modeId);
        setLeaderboardError(null);
        setLeaderboardRefreshKey((key) => key + 1);
      })
      .catch(() => {
        // Če shranjevanje rezultata ne uspe, pustimo uporabniku pregled rezultatov
      });
  }, [
    auth.user,
    game.activeMode,
    game.correctAnswers,
    game.elapsedMs,
    game.historyEra,
    game.phase,
    game.points,
    game.questionResults,
    game.questions.length,
    isLocalCoop,
    localPlayers,
  ]);

  useEffect(() => {
    const requestIdle = window.requestIdleCallback
      ? (callback: IdleRequestCallback) => window.requestIdleCallback(callback, { timeout: 800 })
      : (callback: IdleRequestCallback) => window.setTimeout(() => callback({ didTimeout: false, timeRemaining: () => 0 }), 150);

    const idleId = requestIdle(() => setIsMapMountReady(true));

    return () => {
      if (typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      } else {
        window.clearTimeout(idleId);
      }
    };
  }, []);

  const selectLeaderboardMode = (tabId: string) => {
    const modeId = Number(tabId);
    if (modeId === leaderboardModeId) return;
    setLeaderboardModeId(modeId);
    setLoadingLeaderboardModeId(modeId);
    setLeaderboardError(null);
  };

  return (
    <main className={styles.shell}>
      <div className={styles.map}>
        <div aria-hidden="true" className={styles.starfield} />
        {isMapMountReady && (
          <EuropeMap
            key={theme}
            ref={mapRef}
            theme={theme}
            geojson={geojson}
            land={historyLand}
            history={historyMap}
            display={display}
            style={{ width: '100vw', height: '100vh' }}
            onClick={selectMapLocation}
            onLoaded={() => setIsMapLoaded(true)}
          />
        )}
      </div>
      {gameState !== 'started' && (
        <Overlay
          blur
          className={[
            styles.mapBlurOverlay,
            isQuizComplete && styles.resultOverlay,
            isReadyToStart && styles.startOverlay,
          ]
            .filter(Boolean)
            .join(' ')}
          onClick={
            isReadyToStart
              ? (event) => {
                  if (event.target === event.currentTarget) {
                    start();
                  }
                }
              : undefined
          }
        >
          {gameState === 'ready' && !isHelpOpen && (
            <div className={styles.startButton}>
              <GameButton
                type="start"
                disabled={!isMapLoaded}
                ariaLabel={gameText.modes.startAction}
                title={gameText.modes.startAction}
                onClick={() => {
                  setIsHelpOpen(false);
                  start();
                }}
              />
              {!isMapLoaded && (
                <LoadingSpinner
                  className={styles.startSpinner}
                  role="status"
                  aria-label={gameText.map.loadingState}
                />
              )}
            </div>
          )}
          {isQuizComplete && (
            <ResultSummary
              points={game.points}
              correctAnswers={game.correctAnswers}
              totalQuestions={game.questions.length}
              maxPointsPerQuestion={isCountryGuess ? pointsPerCountryHit : maxPointsPerQuestion}
              questionResults={game.questionResults.map((result) => ({
                ...result,
                review: reviewFor(result.review),
              }))}
              onReplay={newGame}
              content={isCountryGuess ? COUNTRY_GUESS_SUMMARY_CONTENT : RESULT_SUMMARY_CONTENT}
              stat={
                isCountryGuess
                  ? { label: gameText.countryGuess.timeLabel, value: formatTime(game.elapsedMs) }
                  : undefined
              }
            />
          )}
        </Overlay>
      )}
      <GameplayInstructions
        isOpen={gameState === 'ready' && isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        backLabel={gameText.instructions.backLabel}
        eyebrow={gameText.instructions.eyebrow}
        title={gameText.instructions.title}
        description={gameText.instructions.description}
        steps={[...gameText.instructions.steps]}
      />
      {notices.length > 0 && (
        <div className={styles.notices}>
          {notices.map((notice) => (
            <p key={notice}>{notice}</p>
          ))}
        </div>
      )}
      {gameState === 'ready' && !isHelpOpen && (
        <>
          <FloatingPanel position="top-left" priority="high" className={styles.readyControls}>
            <button
              type="button"
              className={`${styles.localGame} ${isLocalCoop ? styles.localCoopActive : ''}`}
              onClick={() => setIsLocalCoopOpen(true)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="9" cy="8" r="3.2" />
                <path d="M3.5 19c.9-3.4 3-5.1 5.5-5.1s4.6 1.7 5.5 5.1" />
                <circle cx="17" cy="9" r="2.4" />
                <path d="M15.5 14.4c2.6.1 4.3 1.7 5 4.6" />
              </svg>
              {isLocalCoop
                ? gameText.localCoop.activeButtonLabel(localPlayers.length)
                : gameText.localCoop.buttonLabel}
            </button>
            <span className={styles.helpControl}>
              <GameButton
                type="help"
                ariaLabel={gameText.instructions.eyebrow}
                onClick={() => setIsHelpOpen(true)}
              />
              <span className={styles.helpLabel} aria-hidden="true">
                {gameText.instructions.eyebrow}
              </span>
            </span>
          </FloatingPanel>
          <FloatingPanel position="top-right" priority="high">
            <AccountControls
              user={auth.user}
              onLogin={() => setIsAuthOpen(true)}
              onOpenProfile={() => setIsProfileOpen(true)}
              onLogout={() => {
                setIsProfileOpen(false);
                auth.logout();
              }}
            />
          </FloatingPanel>
        </>
      )}
      {gameState === 'started' && (
        <FloatingPanel position="top-left" priority="high" className={styles.gameControls}>
          {isLocalCoop && (
            <span className={styles.activeMode}>
              {gameText.localCoop.turnBadge(game.questionIndex + 1, game.questions.length, currentPlayer)}
            </span>
          )}
          {isCountryGuess && (
            <span className={styles.stopwatch} role="timer" aria-label={gameText.countryGuess.timeLabel}>
              {formatTime(game.elapsedMs)}
            </span>
          )}
          <span className={styles.playControls}>
            <GameButton
              type="pause"
              ariaLabel={gameText.controls.pause}
              title={gameText.controls.pause}
              onClick={() => void pause()}
            />
            <GameButton
              type="stop"
              ariaLabel={gameText.controls.stop}
              title={gameText.controls.stop}
              onClick={() => setIsStopConfirmOpen(true)}
            />
          </span>
        </FloatingPanel>
      )}
      {game.activeMode && (
        <>
          {!isQuizComplete && (
            isLocalCoop ? (
              <FloatingPanel position="top-right" className={styles.scorePanel}>
                <aside className={styles.localScoreboard} aria-label={gameText.localCoop.leaderboard.title}>
                  <span className={styles.localScoreLabel}>
                    {isCountryGuess ? gameText.countryGuess.hitsLabel : gameText.playerPointsLabel}
                  </span>
                  <ul className={styles.localScoreList}>
                    {localPlayerScores.map(({ name, points, isActive }) => (
                      <li
                        key={name}
                        className={styles.localScoreRow}
                        aria-current={isActive ? 'true' : undefined}
                      >
                        <span className={styles.localScoreName}>{name}</span>
                        <span className={styles.localScoreValue}>{formatScore(points)}</span>
                      </li>
                    ))}
                  </ul>
                </aside>
              </FloatingPanel>
            ) : (
              <PlayerScore
                points={game.points}
                pointsLabel={isCountryGuess ? gameText.countryGuess.hitsLabel : gameText.playerPointsLabel}
                className={styles.scorePanel}
              />
            )
          )}
          {isCountryGuessRunning && currentQuestion && (
            <FloatingPanel position="bottom-center" className={styles.questionPanel}>
              <CountryGuessPanel
                key={currentQuestion.id}
                prompt={currentQuestion.prompt}
                questionLabel={gameText.countryGuess.label(game.questionIndex + 1, game.questions.length)}
                inputLabel={gameText.countryGuess.inputLabel}
                placeholder={gameText.countryGuess.placeholder}
                skipLabel={gameText.countryGuess.skipLabel}
                wrongAnswer={game.selectedAnswer}
                wrongAnswerMessage={gameText.countryGuess.wrongAnswer}
                previousResult={
                  lastResult && {
                    isCorrect: lastResult.isCorrect,
                    message: lastResult.isCorrect
                      ? gameText.countryGuess.previousCorrect(String(lastResult.correctAnswer))
                      : gameText.countryGuess.previousSkipped(String(lastResult.correctAnswer)),
                  }
                }
                onSubmit={(answer) => void answerCountryGuess(answer)}
                onSkip={() => void answerCountryGuess()}
              />
            </FloatingPanel>
          )}
          {gameState === 'started' && historyQuestion && (
            <FloatingPanel position="bottom-center" className={styles.questionPanel}>
              <HistoryQuestionPanel
                key={historyQuestion.id}
                question={historyQuestion}
                questionLabel={gameText.question.label(game.questionIndex + 1, game.questions.length)}
                selectedLocation={game.selectedAnswer}
                selectedOptionIds={game.selectedHistoryOptions}
                result={game.historyFeedback}
                feedback={feedback}
                submitting={isHistorySubmitting}
                legend={
                  isCompactViewport ? (
                    <details className={styles.compactLegend}>
                      <summary>{gameText.history.legend.summary}</summary>
                      {historyLegend}
                    </details>
                  ) : undefined
                }
                onToggle={(optionId) => {
                  if (!checkingAnswer.current && !isAnswerSubmitted) {
                    dispatch({ type: 'toggleHistoryOption', optionId });
                  }
                }}
                onSelect={(optionId) => {
                  if (!checkingAnswer.current && !isAnswerSubmitted) {
                    dispatch({ type: 'selectHistoryOption', optionId });
                  }
                }}
                onSubmit={() => void submitHistoryAnswer()}
                onNext={nextQuestion}
              />
            </FloatingPanel>
          )}
          {gameState === 'started' && historyLegend && !isCompactViewport && (
            <FloatingPanel position="bottom-right" className={styles.historyLegendPanel}>
              {historyLegend}
            </FloatingPanel>
          )}
          {gameState === 'started' && !isCountryGuess && !isHistory && (
            <FloatingPanel position="bottom-center" className={styles.questionPanel}>
              <QuestionPanel
                question={currentQuestion}
                selectedAnswer={game.selectedAnswer ?? undefined}
                onSubmit={submitAnswer}
                feedback={feedback}
                onNext={nextQuestion}
                questionLabel={gameText.question.label(game.questionIndex + 1, game.questions.length)}
              >
                {currentResult && (
                  <p
                    className={`${styles.answerFeedback} ${
                      currentResult.quality === 'good'
                        ? styles.answerFeedbackGood
                        : currentResult.quality === 'medium'
                          ? styles.answerFeedbackClose
                          : styles.answerFeedbackBad
                    }`}
                  >
                    <strong>
                      {currentResult.quality === 'good'
                        ? gameText.results.correctLabel
                        : currentResult.quality === 'medium'
                          ? gameText.results.partiallyCorrectLabel
                          : gameText.results.incorrectLabel}
                    </strong>
                    {currentResult.distanceKm !== undefined && (
                      <span>{gameText.feedback.distance(formatDistance(currentResult.distanceKm))}</span>
                    )}
                    <span>
                      {gameText.feedback.points(currentResult.pointsEarned, maxPointsPerQuestion)}
                    </span>
                  </p>
                )}
              </QuestionPanel>
            </FloatingPanel>
          )}
        </>
      )}
      {(!game.activeMode || isQuizComplete) && (
        <Leaderboards
          entries={isLocalCoop ? toLocalLeaderboardEntries(localLeaderboards[leaderboardModeId]) : leaderboards}
          currentPlayerName={currentPlayer}
          content={isLocalCoop ? LOCAL_LEADERBOARD_CONTENT : LEADERBOARD_CONTENT}
          tabs={LEADERBOARD_TABS}
          activeTabId={String(leaderboardModeId)}
          onTabChange={selectLeaderboardMode}
          isLoading={isLocalCoop ? false : isLoadingLeaderboards}
          loadingLabel={<AppLoadingSpinner label={gameText.leaderboard.loadingState} />}
          className={`${styles.leaderboardPanel} ${!game.activeMode ? styles.leaderboardBelowAccount : ''} ${isQuizComplete ? styles.leaderboardOnResults : ''}`}
        />
      )}
      <CardsModal
        isOpen={isModalOpen}
        cardsClassName={
          gameState === 'selecting' && !isChoosingHistoryEra ? styles.modeCardsGrid : undefined
        }
        onBackdropClick={
          isPaused ? () => void resume() : gameState === 'selecting' ? back : undefined
        }
        backButton={
          gameState === 'selecting'
            ? {
                onClick: back,
                label: gameText.controls.back,
              }
            : undefined
        }
        eyebrow={isPaused ? gameText.controls.pausedEyebrow : undefined}
        title={isPaused ? gameText.controls.pausedTitle : isChoosingHistoryEra ? gameText.history.eraTitle : gameText.controls.chooseModeTitle}
        description={isPaused ? gameText.controls.pausedDescription : isChoosingHistoryEra ? gameText.history.eraDescription : undefined}
        footer={
          game.activeMode && (
            <div className={styles.pauseActions}>
              <GameButton type="resume" label={gameText.controls.resume} onClick={() => void resume()} />
            </div>
          )
        }
      >
        {!game.activeMode && isChoosingHistoryEra && (
          HISTORY_ERAS.map((era) => (
            <Card key={era} onClick={() => void selectMode(HISTORY_MODE, era)}>
              <span className={styles.cardTitle}>{gameText.history.eras[era]}</span>
              <span className={styles.cardAction}>
                {game.loadingModeId === HISTORY_MODE.id ? gameText.modes.loadingAction : gameText.modes.startAction}
              </span>
            </Card>
          ))
        )}
        {!game.activeMode && !isChoosingHistoryEra &&
          GAME_MODES.map((mode) => (
            <Card key={mode.name} className={styles.modeCard} onClick={() => void selectMode(mode)}>
              <span className={styles.modeCardImage}>
                <img alt="" loading="lazy" src={mode.image} />
              </span>
              <span className={styles.cardTitle}>{mode.name}</span>
              <span className={styles.cardAction}>
                {game.loadingModeId === mode.id ? gameText.modes.loadingAction : gameText.modes.startAction}
                {game.loadingModeId !== mode.id && <span> {gameText.modes.actionArrow}</span>}
              </span>
            </Card>
          ))}
      </CardsModal>
      <CardsModal
        isOpen={isStopConfirmOpen}
        onBackdropClick={() => setIsStopConfirmOpen(false)}
        eyebrow={gameText.controls.stopConfirmEyebrow}
        title={gameText.controls.stopConfirmTitle}
        description={
          isCountryGuess
            ? gameText.controls.stopConfirmDescriptionCountryGuess
            : gameText.controls.stopConfirmDescription
        }
        footer={
          <div className={styles.pauseActions}>
            <GameButton
              type="resume"
              label={gameText.controls.resume}
              onClick={() => setIsStopConfirmOpen(false)}
            />
            <GameButton
              type="stop"
              label={gameText.controls.stop}
              onClick={() => {
                setIsStopConfirmOpen(false);
                stop();
              }}
            />
          </div>
        }
      />
      {isAuthOpen && (
        <AuthDialog onClose={() => setIsAuthOpen(false)} onLogin={auth.login} onRegister={auth.register} />
      )}
      {isProfileOpen && auth.user && (
        <ProfileDialog
          user={auth.user}
          onClose={() => setIsProfileOpen(false)}
          onLogout={() => {
            setIsProfileOpen(false);
            auth.logout();
            setLeaderboardRefreshKey((key) => key + 1);
          }}
          onUserUpdated={(updatedUser) => {
            auth.setUser(updatedUser);
            setLeaderboardRefreshKey((key) => key + 1);
          }}
        />
      )}
      {isLocalCoopOpen && (
        <LocalCoopDialog
          isCoopEnabled={isLocalCoop}
          players={localPlayers}
          rounds={localRoundsTotal}
          hasLocalScores={Object.keys(localLeaderboards).length > 0}
          onApply={(enabled, players, rounds) => {
            setIsLocalCoop(enabled);
            setLocalPlayers(players);
            setLocalRoundsTotal(rounds);
          }}
          onResetLocalLeaderboard={() => setLocalLeaderboards({})}
          onClose={() => setIsLocalCoopOpen(false)}
        />
      )}
    </main>
  );
}

export default Game;
