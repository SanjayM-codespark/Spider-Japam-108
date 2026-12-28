/**
 * The public content kept on the phone, so the app works with no internet.
 *
 * A copy ships inside the app (assets/offline). When the server has something
 * newer it is downloaded, kept in the database and used instead.
 */
import {getSetting, setSetting} from '../../database/database';
import {apiRequest} from '../api';
import type {LibraryCategory, LibraryContent, LibrarySubcategory} from '../library';
import type {Help} from '../help';
import type {PoojaGuide} from '../poojaGuide';
import type {PanchangamFestival} from '../panchangam';
import type {Translations} from '../localized';

export type OfflineGuide = PoojaGuide & {
  weekday: number | null;
  tithi: number | null;
  nakshatra: number | null;
  tamil_month: number | null;
  tamil_day: number | null;
  on_date: string | null;
};

export type ContentBundle = {
  version: string;
  generatedAt: string;
  categories: LibraryCategory[];
  subcategories: LibrarySubcategory[];
  /** Ordered by title, each with its full text in every language. */
  contents: (LibraryContent & {is_default?: boolean})[];
  helps: (Help & {translations?: Translations})[];
  guides: OfflineGuide[];
  festivals: (PanchangamFestival & {date: string})[];
  settings: {app_name: string; playstore_link: string; app_store_link: string};
};

const SAVED_KEY = 'offline_bundle';
/** The package is large, so a slow connection gets longer than a normal call. */
const DOWNLOAD_TIMEOUT_MS = 120000;

let loading: Promise<ContentBundle> | null = null;

const load = async (): Promise<ContentBundle> => {
  // Required here, not imported, so the app does not read it before it is needed.
  const shipped = require('../../assets/offline/content.json') as ContentBundle;
  try {
    const saved = await getSetting(SAVED_KEY);
    if (saved) {
      const downloaded = JSON.parse(saved) as ContentBundle;
      // An app update can ship content newer than what was downloaded.
      if (downloaded.generatedAt > shipped.generatedAt) {
        return downloaded;
      }
    }
  } catch {
    // A damaged download is ignored; the shipped copy still works.
  }
  return shipped;
};

export const getContent = (): Promise<ContentBundle> => {
  if (!loading) {
    loading = load();
  }
  return loading;
};

/** Takes newer content from the server. True when something changed. */
export const refreshContent = async (): Promise<boolean> => {
  const held = await getContent();
  const data = await apiRequest<{success: boolean; bundle?: ContentBundle}>(
    `/offline/bundle?version=${encodeURIComponent(held.version)}`,
    undefined,
    DOWNLOAD_TIMEOUT_MS,
  );
  const bundle = data.success ? data.bundle : undefined;
  // An answer with nothing in it must not wipe what the phone already has.
  if (!bundle?.contents?.length || !bundle.categories?.length) {
    return false;
  }
  await setSetting(SAVED_KEY, JSON.stringify(bundle));
  loading = Promise.resolve(bundle);
  return true;
};
