/**
 * The daily Panchangam, worked out by the server. Each name arrives in all five
 * languages and the app picks one when it draws.
 */
import {apiRequest, ApiError} from './api';
import {t} from '../i18n';
import {deviceTimeZone, Position} from './location';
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

export const fetchPanchangam = async (
  date: string,
  position?: Position | null,
): Promise<PanchangamDay> => {
  const params = [`date=${encodeURIComponent(date)}`];
  if (position) {
    params.push(`lat=${position.lat.toFixed(4)}`, `lon=${position.lon.toFixed(4)}`);
  }
  const zone = deviceTimeZone();
  if (zone) {
    params.push(`tz=${encodeURIComponent(zone)}`);
  }
  const data = await apiRequest<{
    success: boolean;
    panchangam?: PanchangamDay;
    message?: string;
  }>(`/panchangam?${params.join('&')}`);

  if (!data.success || !data.panchangam) {
    throw new ApiError('server', data.message || t('Could not load the Panchangam.'));
  }
  return data.panchangam;
};
