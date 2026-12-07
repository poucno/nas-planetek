/**
 * Legenda razkrije imena okupacijskih območij šele po oddaji odgovora, sicer bi
 * izdala razdelitev, ki jo mora dijak ugotoviti iz primerjave prerezov.
 */
export const historyLegendZones = <T,>(zones: T[], revealed: boolean): T[] =>
  revealed ? zones : [];
