/** Colours of the 1941 occupation zones in Slovenia, shared by the map and the legend. */
export const HISTORY_ZONE_COLORS = {
  de: '#b2182b',
  it: '#2166ac',
  hu: '#7b3294',
  ndh: '#3f7d20',
} as const;

export type HistoryZone = keyof typeof HISTORY_ZONE_COLORS;
