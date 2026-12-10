/**
 * Counting who reads what, for the admin panel.
 */
import {apiPost} from './api';

/**
 * Tells the server this user opened a reading. A failure is ignored: the count
 * is not something the reader should see an error about.
 */
export const recordContentView = (contentId: number, token: string): void => {
  apiPost(`/library/contents/${contentId}/view`, {}, token).catch(() => {});
};
