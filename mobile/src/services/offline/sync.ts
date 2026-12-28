/**
 * What happens when the app has internet: newer content is taken from the
 * server, and the user's own mantras are exchanged with it.
 */
import {getSetting} from '../../database/database';
import {syncNaamsFromBackend, syncUserNaams} from '../api';
import {reportServerRecovered} from '../serverStatus';
import {refreshContent} from './store';

let running: Promise<void> | null = null;

const run = async (): Promise<void> => {
  try {
    if (await refreshContent()) {
      await syncNaamsFromBackend();
      // The open screens reload on this.
      reportServerRecovered();
    }
    const token = await getSetting('auth_token');
    if (token) {
      await syncUserNaams(token);
    }
  } catch {
    // No internet, or an older server: what is on the phone stands.
  }
};

export const syncWhenOnline = (): Promise<void> => {
  if (!running) {
    running = run().finally(() => {
      running = null;
    });
  }
  return running;
};
