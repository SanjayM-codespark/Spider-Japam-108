/**
 * The festival season, worked out on the phone so the library lists it first.
 * Mirrors backend/src/services/seasons.js; change both together.
 */
import {dayPanchangam} from './panchangamMath';
import data from '../../assets/offline/panchangam.json';

const AYYAPPA = ['ayyappa', 'ayyappan', 'sabarimala', 'harivarasanam'];
const MURUGAN = ['murugan', 'muruga', 'subramanya', 'skanda', 'kandha'];

type Season = {
  words: string[];
  months: number[];
  tithis?: [number, number];
  days?: [number, number];
};

const SEASONS: Season[] = [
  {words: AYYAPPA, months: [7, 8]},
  {words: AYYAPPA, months: [9], days: [1, 1]},
  {words: MURUGAN, months: [9], days: [2, 32]},
  {words: MURUGAN, months: [6], tithis: [1, 6]},
  {words: ['amman', 'devi', 'goddess', 'durga', 'lakshmi', 'saraswati'], months: [5], tithis: [1, 10]},
  {words: ['shiva', 'sivan', 'siva'], months: [10], tithis: [26, 29]},
  {words: ['ganesh', 'ganesha', 'ganapati', 'vinayagar', 'vinayaka'], months: [4], tithis: [1, 4]},
  {words: ['krishna', 'perumal', 'vishnu', 'govinda'], months: [4], tithis: [16, 23]},
  {words: ['rama', 'ramar', 'raghava'], months: [11], tithis: [1, 9]},
];

const within = (value: number, range?: [number, number]) =>
  !range || (value >= range[0] && value <= range[1]);

const INDIA_MINUTES = 330;
let cached: {day: string; seasons: RegExp[]} = {day: '', seasons: []};

export const currentSeasons = (): RegExp[] => {
  const day = new Date(Date.now() + INDIA_MINUTES * 60000).toISOString().slice(0, 10);
  if (cached.day !== day) {
    const today = dayPanchangam(day, data.defaultPlace, () => INDIA_MINUTES);
    cached = {
      day,
      seasons: SEASONS.filter(
        s =>
          s.months.includes(today.tamil.monthIndex) &&
          within(today.tithi.number, s.tithis) &&
          within(today.tamil.day, s.days),
      ).map(s => new RegExp(`\\b(${s.words.join('|')})`, 'i')),
    };
  }
  return cached.seasons;
};

/** 0 for the first season on now, 1 for the next, ... or null. */
export const seasonRank = (
  seasons: RegExp[],
  ...texts: (string | null | undefined)[]
): number | null => {
  const joined = texts.filter(Boolean).join(' ');
  const index = seasons.findIndex(regex => regex.test(joined));
  return index === -1 ? null : index;
};

/** A stable sort that puts the season's cards first. */
export const sortBySeason = <T>(
  rows: T[],
  texts: (row: T) => (string | null | undefined)[],
): T[] => {
  const seasons = currentSeasons();
  if (!seasons.length) {
    return rows;
  }
  return rows
    .map((row, i) => ({row, i, r: seasonRank(seasons, ...texts(row)) ?? 99}))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map(x => x.row);
};
