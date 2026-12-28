/**
 * The daily Panchangam worked out on the phone. This is the same calculation as
 * backend/src/services/panchangam.js; __tests__/panchangamOffline.test.ts holds
 * the two to the same answers.
 */
import * as Astronomy from 'astronomy-engine';
import type {Names, PanchangamDay} from '../panchangam';
import data from '../../assets/offline/panchangam.json';

export type Place = {
  name: string;
  country: string;
  lat: number;
  lon: number;
  tz: string;
  isDefault?: boolean;
};

/** Minutes the place is ahead of UTC at an instant. */
export type Offset = (instant: Date) => number;

export type ComputedDay = Omit<PanchangamDay, 'festivals' | 'guides'> & {
  weekdayIndex: number;
  tithi: PanchangamDay['tithi'] & {number: number};
  nakshatra: PanchangamDay['nakshatra'] & {index: number};
  tamil: PanchangamDay['tamil'] & {monthIndex: number};
};

const NAMES = data.names;
const HOUR = 3600 * 1000;
// Which eighth of the day each weekday's inauspicious hour is; 0 is Sunday.
const RAHU = [8, 2, 7, 5, 6, 4, 3];
const YAMA = [5, 4, 3, 2, 1, 7, 6];
const GULIKA = [7, 6, 5, 4, 3, 2, 1];

const mod = (value: number, size: number) => ((value % size) + size) % size;

const ayanamsa = (date: Date) =>
  23.853 + 0.013969 * ((date.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.25 * 24 * HOUR));
const sunLongitude = (date: Date) => Astronomy.SunPosition(date).elon;
const moonLongitude = (date: Date) => Astronomy.EclipticGeoMoon(date).lon;
const sidereal = (longitude: number, date: Date) => mod(longitude - ayanamsa(date), 360);
const elongation = (date: Date) => mod(moonLongitude(date) - sunLongitude(date), 360);
const moonSidereal = (date: Date) => sidereal(moonLongitude(date), date);
const yogaAngle = (date: Date) =>
  mod(sidereal(sunLongitude(date), date) + moonSidereal(date), 360);

/** When `angle` next passes a multiple of `size` degrees, to a second. */
const nextBoundary = (angle: (d: Date) => number, size: number, from: Date): Date => {
  const index = (date: Date) => Math.floor(angle(date) / size);
  const start = index(from);
  let low = from.getTime();
  let high = low;
  for (let step = 0; step < 96; step++) {
    high = low + 30 * 60 * 1000;
    if (index(new Date(high)) !== start) {
      break;
    }
    low = high;
  }
  while (high - low > 1000) {
    const middle = (low + high) / 2;
    if (index(new Date(middle)) === start) {
      low = middle;
    } else {
      high = middle;
    }
  }
  return new Date(high);
};

const riseSet = (
  body: Astronomy.Body,
  observer: Astronomy.Observer,
  direction: number,
  from: Date,
): Date | null => Astronomy.SearchRiseSet(body, observer, direction, from, 1)?.date ?? null;

const karanaAt = (date: Date): Names => {
  const index = Math.floor(elongation(date) / 6);
  if (index === 0) {
    return NAMES.FIXED_KARANA[3];
  }
  if (index >= 57) {
    return NAMES.FIXED_KARANA[index - 57];
  }
  return NAMES.MOVABLE_KARANA[(index - 1) % 7];
};

export const dayPanchangam = (date: string, place: Place, offset: Offset): ComputedDay => {
  const [year, month, dayOfMonth] = date.split('-').map(Number);

  /** The instant at which a calendar day begins at the place. */
  const dayStartUtc = (dayNumber: number) => {
    const naive = Date.UTC(year, month - 1, dayNumber);
    const first = naive - offset(new Date(naive)) * 60000;
    // The offset can differ at midnight itself (a clock change that day).
    return naive - offset(new Date(first)) * 60000;
  };
  const dayStart = dayStartUtc(dayOfMonth);
  const dayEnd = dayStartUtc(dayOfMonth + 1);

  const timeOf = (at: Date) => {
    const local = new Date(at.getTime() + offset(at) * 60000);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())}`;
  };

  const observer = new Astronomy.Observer(place.lat, place.lon, 10);
  const from = new Date(dayStart);
  const sunriseFound = riseSet(Astronomy.Body.Sun, observer, +1, from);
  const sunsetFound = riseSet(Astronomy.Body.Sun, observer, -1, from);
  // Near the poles the Sun may not rise or set; stand-ins keep the rest working.
  const polar =
    !sunriseFound ||
    !sunsetFound ||
    sunriseFound.getTime() > dayEnd ||
    sunsetFound.getTime() > dayEnd;
  const sunrise = polar ? new Date(dayStart + 12 * HOUR) : sunriseFound!;
  const sunset = polar ? new Date(dayStart + 18 * HOUR) : sunsetFound!;
  const onThisDay = (at: Date | null) =>
    at && at.getTime() < dayEnd ? timeOf(at) : null;
  const moonrise = riseSet(Astronomy.Body.Moon, observer, +1, from);
  const moonset = riseSet(Astronomy.Body.Moon, observer, -1, from);

  const ends = (angle: (d: Date) => number, size: number) => {
    const at = nextBoundary(angle, size, sunrise);
    return {time: timeOf(at), nextDay: at.getTime() >= dayEnd};
  };

  const tithiNumber = Math.floor(elongation(sunrise) / 12) + 1; // 1..30
  const shukla = tithiNumber <= 15;
  const nakshatraIndex = Math.floor(moonSidereal(sunrise) / (360 / 27));

  const weekdayIndex = new Date(Date.UTC(year, month - 1, dayOfMonth)).getUTCDay();
  const eighth = (sunset.getTime() - sunrise.getTime()) / 8;
  const part = (n: number) =>
    polar
      ? {start: null, end: null}
      : {
          start: timeOf(new Date(sunrise.getTime() + (n - 1) * eighth)),
          end: timeOf(new Date(sunrise.getTime() + n * eighth)),
        };

  const signAt = (at: Date) => Math.floor(sidereal(sunLongitude(at), at) / 30);
  const monthIndex = signAt(sunset);
  let tamilDay = 1;
  while (tamilDay < 33 && signAt(new Date(sunset.getTime() - tamilDay * 24 * HOUR)) === monthIndex) {
    tamilDay++;
  }

  return {
    date,
    place: {
      name: place.name,
      country: place.country,
      tz: place.tz,
      near: false,
      isDefault: Boolean(place.isDefault),
    },
    polar,
    weekday: NAMES.WEEKDAY[weekdayIndex],
    weekdayIndex,
    sunrise: polar ? null : timeOf(sunrise),
    sunset: polar ? null : timeOf(sunset),
    moonrise: onThisDay(moonrise),
    moonset: onThisDay(moonset),
    tithi: {
      name:
        tithiNumber === 30
          ? NAMES.AMAVASYA
          : NAMES.TITHI[(shukla ? tithiNumber : tithiNumber - 15) - 1],
      number: tithiNumber,
      paksha: shukla ? NAMES.PAKSHA.shukla : NAMES.PAKSHA.krishna,
      ends: ends(elongation, 12),
    },
    nakshatra: {
      name: NAMES.NAKSHATRA[nakshatraIndex],
      index: nakshatraIndex,
      ends: ends(moonSidereal, 360 / 27),
    },
    yoga: {
      name: NAMES.YOGA[Math.floor(yogaAngle(sunrise) / (360 / 27))],
      ends: ends(yogaAngle, 360 / 27),
    },
    karana: {name: karanaAt(sunrise), ends: ends(elongation, 6)},
    tamil: {month: NAMES.TAMIL_MONTH[monthIndex], monthIndex, day: tamilDay},
    rahuKalam: part(RAHU[weekdayIndex]),
    yamagandam: part(YAMA[weekdayIndex]),
    gulikai: part(GULIKA[weekdayIndex]),
  };
};
