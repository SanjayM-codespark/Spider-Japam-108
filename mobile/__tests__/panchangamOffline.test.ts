/**
 * The phone works the Panchangam out itself; it has to agree with the server.
 */
import {dayPanchangam} from '../src/services/offline/panchangamMath';

const server = require('../../backend/src/services/panchangam');

const places = [
  {name: 'Chennai', country: 'India', lat: 13.0827, lon: 80.2707, tz: 'Asia/Kolkata', offset: () => 330},
  // A zone behind UTC, with no clock change on these dates (UTC-6 in winter).
  {name: 'Chicago', country: 'United States', lat: 41.85, lon: -87.65, tz: 'America/Chicago', offset: () => -360},
];
const dates = ['2026-01-15', '2026-02-15', '2026-11-30', '2026-12-28', '2027-01-14'];

describe.each(places)('Panchangam on the phone in $name', place => {
  it.each(dates)('matches the server on %s', date => {
    const theirs = server.dayPanchangam(date, place);
    const ours = dayPanchangam(date, place, place.offset);

    // The server also sends fields the screen never reads.
    delete theirs.place.lat;
    delete theirs.place.lon;
    delete theirs.tithi.pakshaKey;
    expect(ours).toEqual(theirs);
  });
});
