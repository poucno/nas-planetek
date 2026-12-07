// Velike črke, strešice in odvečni presledki ne štejejo kot napaka
const normalizeName = (name: string) =>
  name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

export const isAcceptedCountryName = (answer: string, acceptedNames: string[]) =>
  acceptedNames.some((name) => normalizeName(name) === normalizeName(answer));


export const COUNTRY_GUESS_POINTS_PER_HIT = 1000;
export const COUNTRY_GUESS_MAX_TIME_PENALTY = 500;

export const scoreCountryGuess = (hits: number, elapsedMs: number) => {
  const timePenalty = Math.min(COUNTRY_GUESS_MAX_TIME_PENALTY, Math.round(elapsedMs / 1000));
  return Math.max(0, hits * COUNTRY_GUESS_POINTS_PER_HIT - timePenalty);
};
