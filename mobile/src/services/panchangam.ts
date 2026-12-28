/**
 * The daily Panchangam, worked out on the phone so it needs no internet. Each
 * name comes in all five languages and the app picks one when it draws.
 */
import {dayPanchangam} from './offline/panchangamMath';
import {getContent, type OfflineGuide} from './offline/store';
import data from '../assets/offline/panchangam.json';
import {deviceTimeZone} from './timeZone';
import type {GuideBrief} from './poojaGuide';

export type Names = {en: string; ta: string; hi: string; te: string; ml: string};

/** A time of day at the place, and whether it is already the next morning. */
export type Moment = {time: string; nextDay: boolean} | null;

export type Span = {start: string | null; end: string | null};

export type PanchangamFestival = {
  id: number;
  name: string;
  translations: Partial<Record<'ta' | 'hi' | 'te' | 'ml', {name?: string}>>;
  notes: string;
};

export type PanchangamDay = {
  date: string;
  place: {
    name: string;
    country: string;
    tz: string;
    /** The nearest city is a little way off, so it is "near" it. */
    near: boolean;
    /** No position was given, so this is the default city. */
    isDefault: boolean;
  };
  /** The Sun does not rise or set here today, so those timings are blank. */
  polar: boolean;
  weekday: Names;
  sunrise: string | null;
  sunset: string | null;
  moonrise: string | null;
  moonset: string | null;
  tithi: {name: Names; paksha: Names; ends: Moment};
  nakshatra: {name: Names; ends: Moment};
  yoga: {name: Names; ends: Moment};
  karana: {name: Names; ends: Moment};
  tamil: {month: Names; day: number};
  rahuKalam: Span;
  yamagandam: Span;
  gulikai: Span;
  festivals: PanchangamFestival[];
  guides: GuideBrief[];
};

const CITIES: Record<string, {name: string; country: string; lat: number; lon: number}> =
  data.cities;
/** Used when the phone's zone is not known: Chennai, on India's clock. */
const INDIA_MINUTES = 330;

/** Whether a guide belongs to the day: every condition it sets agrees. */
const isFor = (guide: OfflineGuide, day: ReturnType<typeof dayPanchangam>) =>
  (
    [
      [guide.weekday, day.weekdayIndex],
      [guide.tithi, day.tithi.number],
      [guide.nakshatra, day.nakshatra.index],
      [guide.tamil_month, day.tamil.monthIndex],
      [guide.tamil_day, day.tamil.day],
      [guide.on_date, day.date],
    ] as const
  ).every(([wanted, value]) => wanted === null || wanted === value);

export const fetchPanchangam = async (date: string): Promise<PanchangamDay> => {
  const zone = deviceTimeZone();
  const city = zone ? CITIES[zone] : undefined;
  // The place is the phone's own zone, so the phone's clock rules apply to it.
  const day = city
    ? dayPanchangam(date, {...city, tz: zone!}, at => -at.getTimezoneOffset())
    : dayPanchangam(date, {...data.defaultPlace, isDefault: true}, () => INDIA_MINUTES);
  const {festivals, guides} = await getContent();
  return {
    ...day,
    festivals: festivals.filter(festival => festival.date === date),
    guides: guides
      .filter(guide => isFor(guide, day))
      .map(guide => ({
        id: guide.id,
        title: guide.title,
        deity: guide.deity,
        summary: guide.summary,
        durationMinutes: guide.duration_minutes,
        translations: guide.translations,
      })),
  };
};
