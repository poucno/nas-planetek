import type { ReactNode } from 'react';
import { HISTORY_ZONE_COLORS, type HistoryZone } from './historyZoneColors';
import styles from './HistoryMapLegend.module.css';

export type HistoryMapLegendLabels = {
  border: ReactNode;
  occupation: ReactNode;
  front: ReactNode;
  compare: ReactNode;
  schematic: ReactNode;
  attribution: ReactNode;
};

export type HistoryMapLegendProps = {
  /** Dates the player can switch between, one entry means no comparison. */
  slices: { id: string; label: string }[];
  activeSliceId: string;
  onSelectSlice: (sliceId: string) => void;
  date: ReactNode;
  caption: ReactNode;
  borderNote: ReactNode;
  zones: { zone: HistoryZone; label: ReactNode }[];
  /** Shematsko prikazano območje (črtkana obroba) je na prerezu. */
  hasSchematicArea?: boolean;
  hasFront: boolean;
  /** Explains when the country, city, river and front names appear on the map. */
  labelsNote?: ReactNode;
  labels: HistoryMapLegendLabels;
  attribution: { text: ReactNode; links: { title: string; url: string }[] };
  className?: string;
};

const HistoryMapLegend = ({
  slices,
  activeSliceId,
  onSelectSlice,
  date,
  caption,
  borderNote,
  zones,
  hasSchematicArea,
  hasFront,
  labelsNote,
  labels,
  attribution,
  className,
}: HistoryMapLegendProps) => (
  <section className={[styles.legend, className].filter(Boolean).join(' ')} aria-label={String(caption)}>
    <header className={styles.header}>
      <span className={styles.date}>{date}</span>
      <span className={styles.caption}>{caption}</span>
    </header>

    {slices.length > 1 && (
      <div className={styles.switcher} role="group" aria-label={String(labels.compare)}>
        {slices.map((slice) => (
          <button
            key={slice.id}
            type="button"
            className={`${styles.sliceButton} ${slice.id === activeSliceId ? styles.sliceButtonActive : ''}`}
            aria-pressed={slice.id === activeSliceId}
            onClick={() => onSelectSlice(slice.id)}
          >
            {slice.label}
          </button>
        ))}
      </div>
    )}

    <ul className={styles.items}>
      <li className={styles.item}>
        <span className={`${styles.swatch} ${styles.borderSwatch}`} aria-hidden="true" />
        {labels.border}
      </li>
      {zones.map(({ zone, label }) => (
        <li className={styles.item} key={zone}>
          <span
            className={`${styles.swatch} ${styles.zoneSwatch}`}
            style={{ backgroundColor: HISTORY_ZONE_COLORS[zone] }}
            aria-hidden="true"
          />
          {label}
        </li>
      ))}
      {hasSchematicArea && (
        <li className={styles.item}>
          <span className={`${styles.swatch} ${styles.schematicSwatch}`} aria-hidden="true" />
          {labels.schematic}
        </li>
      )}
      {hasFront && (
        <li className={styles.item}>
          <span className={`${styles.swatch} ${styles.frontSwatch}`} aria-hidden="true" />
          {labels.front}
        </li>
      )}
    </ul>

    <p className={styles.note}>{borderNote}</p>
    {labelsNote && <p className={styles.note}>{labelsNote}</p>}

    <p className={styles.attribution}>
      <span className={styles.attributionLabel}>{labels.attribution}</span> {attribution.text}
      {attribution.links.map(({ title, url }) => (
        <a key={url} href={url} target="_blank" rel="noreferrer" className={styles.attributionLink}>
          {title}
        </a>
      ))}
    </p>
  </section>
);

export default HistoryMapLegend;
