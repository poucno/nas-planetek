import type { ReactNode } from 'react';
import { QuestionPanel, type QuestionFeedback } from '@nas-planetek/components';
import type { HistoryFeedback, HistoryQuestion } from '@/api/types';
import { gameText } from './gameText';
import { useCompactViewport } from './useCompactViewport';
import styles from './HistoryQuestionPanel.module.css';

const { history, question: questionText } = gameText;
const distanceFormat = new Intl.NumberFormat('sl-SI', { maximumFractionDigits: 1 });

type Props = {
  question: HistoryQuestion;
  questionLabel: string;
  selectedLocation: string | null;
  selectedOptionIds: string[];
  result: HistoryFeedback | null;
  feedback?: QuestionFeedback;
  submitting: boolean;
  /** Map legend, rendered inside the panel on small screens. */
  legend?: ReactNode;
  onToggle: (optionId: string) => void;
  onSelect: (optionId: string) => void;
  onSubmit: () => void;
  onNext: () => void;
};

export default function HistoryQuestionPanel({
  question, questionLabel, selectedLocation, selectedOptionIds, result, feedback, submitting, legend,
  onToggle, onSelect, onSubmit, onNext,
}: Props) {
  const isCompact = useCompactViewport();
  const isSingleChoice = question.kind === 'interpretation';
  const hasChoices = question.kind === 'participants' || isSingleChoice;
  const selection = hasChoices ? selectedOptionIds.join(',') : selectedLocation;
  const correctIds = result?.kind === 'participants'
    ? result.correctAnswer
    : result?.kind === 'interpretation'
      ? [result.correctAnswer]
      : [];

  return (
    <QuestionPanel
      question={question}
      questionLabel={`${questionLabel} · ${question.period}`}
      selectedAnswer={selection === '' ? undefined : selection ?? undefined}
      onSubmit={onSubmit}
      onNext={onNext}
      feedback={feedback}
      submitting={submitting}
      submitLabel={submitting ? questionText.checkingAnswerLabel : questionText.submitLabel}
      nextLabel={questionText.nextLabel}
      className={styles.panel}
    >
      {legend}
      {question.kind === 'interpretation' && (
        <p className={styles.evidence}>
          <strong>{history.evidenceLabel}:</strong> {question.evidence}
        </p>
      )}
      {question.kind === 'participants' && (
        <fieldset className={styles.options} disabled={submitting || !!result}>
          <legend>{history.selectParticipants}</legend>
          {question.options.map(({ id, label }) => {
            const selected = selectedOptionIds.includes(id);
            const correct = correctIds.includes(id);
            const status = result && (correct
              ? (selected ? history.correctChoice : history.missedChoice)
              : (selected ? history.wrongChoice : null));

            return (
              <label key={id} className={styles.option}>
                <input type="checkbox" checked={selected} onChange={() => onToggle(id)} />
                <span>{label}{status && <small>{status}</small>}</span>
              </label>
            );
          })}
        </fieldset>
      )}
      {isSingleChoice && (
        <fieldset className={styles.options} disabled={submitting || !!result}>
          <legend>{history.selectInterpretation}</legend>
          {question.options.map(({ id, label }) => {
            const selected = selectedOptionIds.includes(id);
            const isCorrectChoice = result?.kind === 'interpretation' && correctIds.includes(id);
            const status = result && (isCorrectChoice
              ? history.correctChoice
              : selected ? history.wrongChoice : null);

            return (
              <label key={id} className={styles.option}>
                <input
                  type="radio"
                  name={`interpretation-${question.id}`}
                  checked={selected}
                  onChange={() => onSelect(id)}
                />
                <span>{label}{status && <small>{status}</small>}</span>
              </label>
            );
          })}
        </fieldset>
      )}
      {question.kind === 'location' && (
        <p className={styles.instruction}>
          {selectedLocation ? `${questionText.selectedAnswerLabel} ${selectedLocation}` : history.selectLocation}
        </p>
      )}
      <div aria-live="polite">
        {result && (
          <details className={styles.result} open={!isCompact}>
            <summary className={styles.resultSummary}>{history.explanationLabel}</summary>
            <p><strong>{history.answer} {result.answerLabel}</strong></p>
            <p>
              {result.kind === 'location' && history.distance(distanceFormat.format(result.distanceKm))}
              {result.kind === 'location' && ' · '}
              {history.points(result.points)}
            </p>
            <p>{result.explanation}</p>
            <p><strong>{history.significanceLabel}</strong> {result.significance}</p>
            <p className={styles.sourcesLabel}><strong>{history.sourcesLabel}</strong></p>
            <ul>
              {result.sources.map(({ title, url }) => (
                <li key={url}><a href={url} target="_blank" rel="noreferrer">{title}</a></li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </QuestionPanel>
  );
}
