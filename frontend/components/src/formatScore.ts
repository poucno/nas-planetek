// Slovenski zapis z ločilom tisočic tudi pri štirimestnih številih (6.400, ne 6400)
const scoreFormat = new Intl.NumberFormat('sl-SI', { useGrouping: 'always' });

export const formatScore = (value: number): string => scoreFormat.format(value);
