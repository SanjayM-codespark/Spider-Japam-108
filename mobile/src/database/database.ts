import {open} from '@op-engineering/op-sqlite';

export interface Naam {
  id: number;
  name: string;
  mantra: string;
  bead_count: number;
  daily_goal: number;
  weekly_goal: number;
  monthly_goal: number;
  yearly_goal: number;
  is_selected: number;
  is_default: number;
  count: number;
  total_beads: number;
  /**
   * Id of this naam in the backend `naams` table, or null when the naam was
   * created on the phone. `id` stays the local row id so the counter and the
   * reports keep working on names the device chose itself.
   */
  remote_id: number | null;
  /**
   * Id of the Sacred Library reading this naam was created from, or null for a
   * naam that was not. It is what lets "Start Naam Jap" find the naam it made
   * for a reading instead of adding the same reading again.
   */
  content_id: number | null;
  /**
   * User ID from the backend for user-specific naams. Null for admin naams.
   */
  user_id: number | null;
  /**
   * Whether this user naam has been synced to the server.
   */
  synced: number;
  /**
   * JSON text: {"ta": {"name": "...", "mantra": "..."}, ...}. Set for a naam
   * made from a library reading, so the counter and the list can show it in
   * the app's language. Null for a naam typed in by hand.
   */
  translations?: string | null;
  created_at: string;
}

/** A naam as it comes from the backend, ready to be written to the local table. */
export interface RemoteNaamInput {
  remoteId: number;
  name: string;
  mantra: string;
  beadCount: number;
  dailyGoal: number;
  weeklyGoal: number;
  monthlyGoal: number;
  yearlyGoal: number;
}

let dbPromise: Promise<any> | null = null;
let writeQueue: Promise<any> = Promise.resolve();

/**
 * Whose counting the app is showing. Counts, totals, the daily log and meditation
 * time live only in this phone's database and are stored against the id of the
 * signed-in account, so two accounts on one phone keep separate figures. 0 is
 * used while nobody is signed in.
 */
let activeUserId = 0;

/**
 * Columns of a naam, with the active user's count and total_beads laid over it.
 * The naam table itself is shared by every account on the phone; the progress
 * lives in naam_progress, one row per user per naam.
 */
const NAAM_SELECT = `SELECT n.id, n.name, n.mantra, n.bead_count, n.daily_goal,
  n.weekly_goal, n.monthly_goal, n.yearly_goal, n.is_selected, n.is_default,
  n.remote_id, n.content_id, n.user_id, n.synced, n.translations, n.created_at,
  COALESCE(p.count, 0) AS count, COALESCE(p.total_beads, 0) AS total_beads
  FROM naam n
  LEFT JOIN naam_progress p ON p.naam_id = n.id AND p.user_id = ?`;

/**
 * Switch the app to an account (or to 0 when signed out). The first account to
 * sign in on a phone adopts whatever was counted before accounts kept their own
 * figures, so an upgrade does not make existing counts disappear.
 */
export const setActiveUser = async (userId: number | null): Promise<void> => {
  activeUserId = userId ?? 0;
  if (!activeUserId) {
    return;
  }
  const database = await getDatabase();
  const adopted = await database.execute(
    "SELECT value FROM settings WHERE key = 'legacy_counts_adopted'",
  );
  if (((adopted.rows as unknown[]) ?? []).length > 0) {
    return;
  }
  // The flag is set first; an adoption that fails half way would otherwise be
  // retried by the next account to sign in and hand them the first one's counts.
  await database.execute(
    "INSERT INTO settings (key, value) VALUES ('legacy_counts_adopted', '1')",
  );
  // Mantras added before logging in belong to this account too.
  for (const table of ['count_daily', 'sessions', 'naam_progress', 'naam']) {
    await database.execute(`UPDATE ${table} SET user_id = ? WHERE user_id = 0`, [
      activeUserId,
    ]);
  }
};

/** Remove everything counted by one account, e.g. when the account is deleted. */
export const clearUserData = async (userId: number): Promise<void> => {
  const database = await getDatabase();
  for (const table of ['count_daily', 'sessions', 'naam_progress', 'deleted_mantra']) {
    await database.execute(`DELETE FROM ${table} WHERE user_id = ?`, [userId]);
  }
};

export const getDatabase = (): Promise<any> => {
  if (!dbPromise) {
    dbPromise = (async () => {
      const database = await open({name: 'japam108.db'});
      await database.execute('PRAGMA journal_mode = WAL;');
      await createTable(database);
      return database;
    })();
  }
  return dbPromise as Promise<any>;
};

export const formatDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Naams an earlier build of the app shipped with. They were written into the
 * local table on first launch and are not owned by the admin panel, so they are
 * removed once. Naams now only come from the backend.
 */
const PRESEEDED_NAAM_NAMES = [
  'Hare Krishna',
  'Om Namah Shivaya',
  'Ram',
  'Om',
  'Gayatri Mantra',
];

const createTable = async (database: any) => {
  await database.execute(
    `CREATE TABLE IF NOT EXISTS naam (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      mantra TEXT DEFAULT '',
      bead_count INTEGER DEFAULT 108,
      daily_goal INTEGER DEFAULT 1,
      weekly_goal INTEGER DEFAULT 7,
      monthly_goal INTEGER DEFAULT 30,
      yearly_goal INTEGER DEFAULT 365,
      is_selected INTEGER DEFAULT 0,
      is_default INTEGER DEFAULT 0,
      count INTEGER DEFAULT 0,
      total_beads INTEGER DEFAULT 0,
      remote_id INTEGER,
      user_id INTEGER,
      synced INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    )`,
  );

  await database.execute(
    `CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    )`,
  );

  await database.execute(
    `CREATE TABLE IF NOT EXISTS count_daily (
      user_id INTEGER NOT NULL DEFAULT 0,
      naam_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      count INTEGER DEFAULT 0,
      from_backfill INTEGER DEFAULT 0,
      PRIMARY KEY (user_id, naam_id, date)
    )`,
  );

  // Running count and completed beads per user per naam.
  await database.execute(
    `CREATE TABLE IF NOT EXISTS naam_progress (
      user_id INTEGER NOT NULL DEFAULT 0,
      naam_id INTEGER NOT NULL,
      count INTEGER DEFAULT 0,
      total_beads INTEGER DEFAULT 0,
      PRIMARY KEY (user_id, naam_id)
    )`,
  );

  await database.execute(
    `CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL DEFAULT 0,
      naam_id INTEGER,
      date TEXT NOT NULL,
      duration_seconds INTEGER NOT NULL DEFAULT 0
    )`,
  );

  // Sacred Library favourites, kept on the phone only. The public library
  // endpoints are unauthenticated, so there is no account to attach a
  // favourite to; storing the id locally is what the heart button toggles.
  // The title is kept alongside so a future favourites list can render without
  // refetching every entry.
  await database.execute(
    `CREATE TABLE IF NOT EXISTS favorite_content (
      content_id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      saved_at TEXT DEFAULT (datetime('now'))
    )`,
  );

  const preseedResult = await database.execute(
    "SELECT value FROM settings WHERE key = 'preseeded_naams_cleared'",
  );
  const preseedFlag = (preseedResult.rows as {value?: string}[]) ?? [];
  if (!preseedFlag.length) {
    // Delete the naams the app used to ship with, together with the bead
    // counts recorded against them, so nothing is left pointing at a naam
    // that no longer exists. The admin panel's naams come back on the next
    // backend sync.
    const placeholders = PRESEEDED_NAAM_NAMES.map(() => '?').join(', ');
    const preseeded = await database.execute(
      `SELECT id FROM naam WHERE name IN (${placeholders})`,
      PRESEEDED_NAAM_NAMES,
    );
    for (const row of preseeded.rows as {id: number}[]) {
      await database.execute('DELETE FROM count_daily WHERE naam_id = ?', [row.id]);
      await database.execute('DELETE FROM naam WHERE id = ?', [row.id]);
    }
    await database.execute(
      "INSERT INTO settings (key, value) VALUES ('preseeded_naams_cleared', '1')",
    );
  }

  const backfillResult = await database.execute(
    "SELECT value FROM settings WHERE key = 'count_daily_backfill'",
  );
  const backfillFlag = (backfillResult.rows as {value?: string}[]) ?? [];
  if (!backfillFlag.length) {
    // Beads counted before the daily log existed. They have no real date, so
    // they are parked on today and flagged, rather than being presented as
    // beads counted today. Unflagged, a naam with a long history would meet its
    // daily goal the moment the app opened and hold a streak for a day nobody
    // practised.
    await database.execute(
      `INSERT INTO count_daily (naam_id, date, count, from_backfill)
       SELECT id, ?, (count + total_beads), 1 FROM naam
       WHERE (count + total_beads) > 0`,
      [formatDateKey(new Date())],
    );
    await database.execute(
      "INSERT INTO settings (key, value) VALUES ('count_daily_backfill', '1')",
    );
  }

  const columnsResult = await database.execute('PRAGMA table_info(naam)');
  const columnNames = columnsResult.rows.map((row: any) => row.name);
  if (!columnNames.includes('is_default')) {
    await database.execute('ALTER TABLE naam ADD COLUMN is_default INTEGER DEFAULT 0');
  }
  if (!columnNames.includes('count')) {
    await database.execute('ALTER TABLE naam ADD COLUMN count INTEGER DEFAULT 0');
  }
  if (!columnNames.includes('total_beads')) {
    await database.execute('ALTER TABLE naam ADD COLUMN total_beads INTEGER DEFAULT 0');
  }
  if (!columnNames.includes('mantra')) {
    await database.execute('ALTER TABLE naam ADD COLUMN mantra TEXT DEFAULT \'\'');
  }
  if (!columnNames.includes('remote_id')) {
    await database.execute('ALTER TABLE naam ADD COLUMN remote_id INTEGER');
    // Rows written by an earlier build used the backend id as the local id.
    // Adopt them as remote naams so their counts stay attached to them.
    await database.execute(
      'UPDATE naam SET remote_id = id WHERE remote_id IS NULL AND is_default = 1',
    );
  }
  if (!columnNames.includes('content_id')) {
    // Set when a reading is started from the Sacred Library, so the counter can
    // find the naam it created before instead of adding the same reading twice.
    await database.execute('ALTER TABLE naam ADD COLUMN content_id INTEGER');
  }
  if (!columnNames.includes('user_id')) {
    // User ID from the backend for user-specific naams. Null for admin naams.
    await database.execute('ALTER TABLE naam ADD COLUMN user_id INTEGER');
  }
  if (!columnNames.includes('translations')) {
    // The name and script of a naam made from a reading, in every language the
    // reading has, so the app's language decides what is shown.
    await database.execute('ALTER TABLE naam ADD COLUMN translations TEXT');
  }
  if (!columnNames.includes('synced')) {
    // Whether this user naam has been synced to the server.
    await database.execute('ALTER TABLE naam ADD COLUMN synced INTEGER DEFAULT 0');
  }
  const countDailyColumns = await database.execute('PRAGMA table_info(count_daily)');
  const countDailyColumnNames = countDailyColumns.rows.map((row: any) => row.name);
  if (!countDailyColumnNames.includes('from_backfill')) {
    // Marks beads carried over from before the daily log existed. They have no
    // real date, so they must not count towards a day's goal.
    await database.execute(
      'ALTER TABLE count_daily ADD COLUMN from_backfill INTEGER DEFAULT 0',
    );
    // Rows written by the earlier build were all backfilled, so every one of
    // them has to be marked now or they would read as real counting.
    await database.execute('UPDATE count_daily SET from_backfill = 1');
  }
  if (!columnNames.includes('updated_at')) {
    // When the server last changed a user's own mantra.
    await database.execute('ALTER TABLE naam ADD COLUMN updated_at TEXT');
  }
  // remote_id is a library id on the admin panel's naams and a mantra id on a
  // user's own. The server numbers the two separately, so each is unique only
  // among its own kind.
  await database.execute('DROP INDEX IF EXISTS idx_naam_remote_id');
  await database.execute(
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_naam_library_id ON naam(remote_id) WHERE user_id IS NULL',
  );
  await database.execute(
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_naam_mantra_id ON naam(user_id, remote_id) WHERE user_id IS NOT NULL',
  );
  // Mantras deleted on the phone that the server has not been told about yet.
  await database.execute(
    `CREATE TABLE IF NOT EXISTS deleted_mantra (
      user_id INTEGER NOT NULL,
      remote_id INTEGER NOT NULL,
      PRIMARY KEY (user_id, remote_id)
    )`,
  );

  // Counting used to be shared by everyone using the phone. Give the daily log
  // and the sessions a user id (0 for what was counted before), and move each
  // naam's running count into naam_progress.
  const dailyCols = (
    await database.execute('PRAGMA table_info(count_daily)')
  ).rows.map((row: any) => row.name);
  if (!dailyCols.includes('user_id')) {
    // The primary key changes, which SQLite can only do by rebuilding the table.
    await database.execute('ALTER TABLE count_daily RENAME TO count_daily_old');
    await database.execute(
      `CREATE TABLE count_daily (
        user_id INTEGER NOT NULL DEFAULT 0,
        naam_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        count INTEGER DEFAULT 0,
        from_backfill INTEGER DEFAULT 0,
        PRIMARY KEY (user_id, naam_id, date)
      )`,
    );
    await database.execute(
      `INSERT INTO count_daily (user_id, naam_id, date, count, from_backfill)
       SELECT 0, naam_id, date, count, COALESCE(from_backfill, 0) FROM count_daily_old`,
    );
    await database.execute('DROP TABLE count_daily_old');
  }
  const sessionCols = (
    await database.execute('PRAGMA table_info(sessions)')
  ).rows.map((row: any) => row.name);
  if (!sessionCols.includes('user_id')) {
    await database.execute(
      'ALTER TABLE sessions ADD COLUMN user_id INTEGER NOT NULL DEFAULT 0',
    );
  }
  if (!sessionCols.includes('naam_id')) {
    await database.execute('ALTER TABLE sessions ADD COLUMN naam_id INTEGER');
  }
  const progressMigrated = await database.execute(
    "SELECT value FROM settings WHERE key = 'naam_progress_migrated'",
  );
  if (((progressMigrated.rows as unknown[]) ?? []).length === 0) {
    await database.execute(
      `INSERT OR IGNORE INTO naam_progress (user_id, naam_id, count, total_beads)
       SELECT 0, id, count, total_beads FROM naam WHERE count > 0 OR total_beads > 0`,
    );
    await database.execute(
      "INSERT INTO settings (key, value) VALUES ('naam_progress_migrated', '1')",
    );
  }

  const result = await database.execute('SELECT COUNT(*) as count FROM naam');
  const count = result.rows[0]?.count ?? 0;

  if (count === 0) {
    // No hardcoded default naams - they will be synced from admin panel
  }
};

export const getAllNaams = async (): Promise<Naam[]> => {
  const database = await getDatabase();
  // Naams from the admin panel first (in backend order), then the ones the
  // user added on this device.
  const result = await database.execute(
    `${NAAM_SELECT} WHERE n.user_id IS NULL OR n.user_id = ?
     ORDER BY (n.remote_id IS NULL), COALESCE(n.remote_id, n.id) ASC`,
    [activeUserId, activeUserId],
  );
  return (result.rows as Naam[]) || [];
};

/**
 * Write naams coming from the backend into the local table, matched on
 * remote_id so an update never creates a duplicate and never touches the local
 * selection, counters or daily log of that naam.
 *
 * Backend naams are always stored with is_default = 1, which is how the app
 * marks a naam as owned by the admin panel.
 */
export const upsertRemoteNaams = async (remoteNaams: RemoteNaamInput[]): Promise<Naam[]> => {
  const database = await getDatabase();

  for (const remote of remoteNaams) {
    const existing = await database.execute('SELECT id FROM naam WHERE remote_id = ? AND user_id IS NULL', [
      remote.remoteId,
    ]);

    const values = [
      remote.name,
      remote.mantra,
      remote.beadCount,
      remote.dailyGoal,
      remote.weeklyGoal,
      remote.monthlyGoal,
      remote.yearlyGoal,
    ];

    if (existing.rows.length > 0) {
      await database.execute(
        `UPDATE naam
            SET translations = CASE WHEN name = ? AND mantra = ? THEN translations ELSE NULL END,
                name = ?, mantra = ?, bead_count = ?, daily_goal = ?, weekly_goal = ?,
                monthly_goal = ?, yearly_goal = ?, is_default = 1
          WHERE remote_id = ? AND user_id IS NULL`,
        // An edited mantra drops its translations, so they are fetched again.
        [remote.name, remote.mantra, ...values, remote.remoteId],
      );
    } else {
      await database.execute(
        `INSERT INTO naam
           (name, mantra, bead_count, daily_goal, weekly_goal, monthly_goal, yearly_goal,
            is_default, is_selected, count, total_beads, remote_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0, 0, 0, ?, datetime('now'))`,
        [...values, remote.remoteId],
      );
    }
  }

  return getAllNaams();
};

export const addNaam = async (
  name: string,
  mantra: string,
  beadCount: number,
  dailyGoal: number,
  weeklyGoal: number,
  monthlyGoal: number,
  yearlyGoal: number,
): Promise<number> => {
  const database = await getDatabase();
  const result = await database.execute(
    `INSERT INTO naam (name, mantra, bead_count, daily_goal, weekly_goal, monthly_goal, yearly_goal)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, mantra, beadCount, dailyGoal, weeklyGoal, monthlyGoal, yearlyGoal],
  );
  return result.insertId;
};

export const selectNaam = async (id: number): Promise<void> => {
  const database = await getDatabase();
  await database.execute('UPDATE naam SET is_selected = 0');
  await database.execute('UPDATE naam SET is_selected = 1 WHERE id = ?', [id]);
};

/**
 * Points the counter at a reading, creating the naam for it the first time.
 *
 * The counter shows whatever naam is selected, so starting a reading from the
 * library means the reading has to become a naam. It is matched on content_id,
 * which means opening the same reading again reuses the naam and its count
 * rather than starting a second one, while a new reading gets its own mala and
 * its own streak.
 *
 * The name, script and bead count are refreshed on every call so an edit to the
 * reading in the admin panel carries over. Counts, streaks and the daily log are
 * left alone.
 */
export const selectNaamForContent = async (input: {
  contentId: number;
  name: string;
  mantra: string;
  beadCount: number;
  translations?: string | null;
}): Promise<number> => {
  const database = await getDatabase();

  const existing = await database.execute(
    'SELECT id FROM naam WHERE content_id = ? LIMIT 1',
    [input.contentId],
  );

  let id: number;
  if (existing.rows.length > 0) {
    id = existing.rows[0].id as number;
    await database.execute(
      'UPDATE naam SET name = ?, mantra = ?, bead_count = ?, translations = COALESCE(?, translations) WHERE id = ?',
      [input.name, input.mantra, input.beadCount, input.translations ?? null, id],
    );
  } else {
    // is_default stays 0: this naam belongs to this device, so the admin naams
    // that arrive on the next sync neither touch nor replace it.
    const inserted = await database.execute(
      `INSERT INTO naam
         (name, mantra, bead_count, content_id, translations, is_default,
          is_selected, count, total_beads, created_at)
       VALUES (?, ?, ?, ?, ?, 0, 0, 0, 0, datetime('now'))`,
      [input.name, input.mantra, input.beadCount, input.contentId, input.translations ?? null],
    );
    id = inserted.insertId as number;
  }

  await selectNaam(id);
  return id;
};

/** Ids of the naams made from a reading that have no translations yet. */
export const getNaamsNeedingTranslations = async (): Promise<
  {id: number; contentId: number}[]
> => {
  const database = await getDatabase();
  const result = await database.execute(
    // A naam made from a reading points at it with content_id; the admin
    // panel's mantras are library entries too, and remote_id is their id.
    `SELECT id, COALESCE(content_id, remote_id) AS library_id FROM naam
      WHERE translations IS NULL
        AND (content_id IS NOT NULL OR (remote_id IS NOT NULL AND user_id IS NULL))`,
  );
  return ((result.rows as {id: number; library_id: number}[]) ?? []).map(row => ({
    id: row.id,
    contentId: row.library_id,
  }));
};

export const setNaamTranslations = async (id: number, translations: string): Promise<void> => {
  const database = await getDatabase();
  await database.execute('UPDATE naam SET translations = ? WHERE id = ?', [translations, id]);
};

export const saveNaamCount = (id: number, count: number, totalBeads: number): Promise<void> => {
  const today = formatDateKey(new Date());
  const userId = activeUserId;
  writeQueue = writeQueue.then(async () => {
    const database = await getDatabase();
    await database.execute(
      `INSERT INTO naam_progress (user_id, naam_id, count, total_beads) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, naam_id) DO UPDATE SET count = excluded.count,
         total_beads = excluded.total_beads`,
      [userId, id, count, totalBeads],
    );
    await database.execute(
      `INSERT INTO count_daily (user_id, naam_id, date, count) VALUES (?, ?, ?, 1)
       ON CONFLICT(user_id, naam_id, date) DO UPDATE SET count = count + 1`,
      [userId, id, today],
    );
  });
  return writeQueue;
};

export const deleteNaam = async (id: number): Promise<void> => {
  const database = await getDatabase();
  await database.execute('DELETE FROM naam WHERE id = ?', [id]);
};

export const updateNaam = async (
  id: number,
  name: string,
  mantra: string,
  beadCount: number,
  dailyGoal: number,
  weeklyGoal: number,
  monthlyGoal: number,
  yearlyGoal: number,
): Promise<void> => {
  const database = await getDatabase();

  await database.execute(
    `UPDATE naam SET name = ?, mantra = ?, bead_count = ?, daily_goal = ?, weekly_goal = ?, monthly_goal = ?, yearly_goal = ?
     WHERE id = ?`,
    [name, mantra, beadCount, dailyGoal, weeklyGoal, monthlyGoal, yearlyGoal, id],
  );
};

// --- User Naams Sync ---

export interface UserNaam {
  id: number;
  user_id: number;
  name: string;
  mantra: string;
  bead_count: number;
  daily_goal: number;
  weekly_goal: number;
  monthly_goal: number;
  yearly_goal: number;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export const getUserNaams = async (): Promise<Naam[]> => {
  const database = await getDatabase();
  // User naams have user_id set and remote_id null (they're not admin naams)
  const result = await database.execute(
    `${NAAM_SELECT} WHERE n.user_id = ? ORDER BY n.is_default DESC, n.created_at ASC`,
    [activeUserId, activeUserId],
  );
  return (result.rows as Naam[]) || [];
};

export const addUserNaam = async (
  userId: number,
  name: string,
  mantra: string,
  beadCount: number,
  dailyGoal: number,
  weeklyGoal: number,
  monthlyGoal: number,
  yearlyGoal: number,
): Promise<number> => {
  const database = await getDatabase();
  const result = await database.execute(
    `INSERT INTO naam (name, mantra, bead_count, daily_goal, weekly_goal, monthly_goal, yearly_goal, user_id, synced, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, datetime('now'))`,
    [name, mantra, beadCount, dailyGoal, weeklyGoal, monthlyGoal, yearlyGoal, userId],
  );
  return result.insertId;
};

export const updateUserNaam = async (
  id: number,
  name: string,
  mantra: string,
  beadCount: number,
  dailyGoal: number,
  weeklyGoal: number,
  monthlyGoal: number,
  yearlyGoal: number,
): Promise<void> => {
  const database = await getDatabase();
  await database.execute(
    `UPDATE naam SET name = ?, mantra = ?, bead_count = ?, daily_goal = ?, weekly_goal = ?, monthly_goal = ?, yearly_goal = ?, synced = 0
     WHERE id = ?`,
    [name, mantra, beadCount, dailyGoal, weeklyGoal, monthlyGoal, yearlyGoal, id],
  );
};

export const deleteUserNaam = async (id: number): Promise<void> => {
  const database = await getDatabase();
  // Remembered first, so the next sync removes it from the server too.
  await database.execute(
    `INSERT OR IGNORE INTO deleted_mantra (user_id, remote_id)
     SELECT user_id, remote_id FROM naam
      WHERE id = ? AND user_id IS NOT NULL AND remote_id IS NOT NULL`,
    [id],
  );
  await database.execute('DELETE FROM naam WHERE id = ? AND user_id IS NOT NULL', [id]);
};

export const getActiveUser = (): number => activeUserId;

/** Server ids of mantras deleted here that the server still has to be told of. */
export const getDeletedMantraIds = async (userId: number): Promise<number[]> => {
  const database = await getDatabase();
  const result = await database.execute(
    'SELECT remote_id FROM deleted_mantra WHERE user_id = ?',
    [userId],
  );
  return (result.rows as {remote_id: number}[]).map(row => row.remote_id);
};

export const forgetDeletedMantra = async (userId: number, remoteId: number): Promise<void> => {
  const database = await getDatabase();
  await database.execute('DELETE FROM deleted_mantra WHERE user_id = ? AND remote_id = ?', [
    userId,
    remoteId,
  ]);
};

/** Server ids this user's mantras on the phone are already linked to. */
export const getLinkedMantraIds = async (userId: number): Promise<number[]> => {
  const database = await getDatabase();
  const result = await database.execute(
    'SELECT remote_id FROM naam WHERE user_id = ? AND remote_id IS NOT NULL',
    [userId],
  );
  return (result.rows as {remote_id: number}[]).map(row => row.remote_id);
};

export const setUserNaamDefault = async (userId: number, id: number): Promise<void> => {
  const database = await getDatabase();
  await database.execute('UPDATE naam SET is_default = 0 WHERE user_id = ? AND is_default = 1', [userId]);
  await database.execute('UPDATE naam SET is_default = 1 WHERE id = ? AND user_id = ?', [id, userId]);
};

/**
 * Records that `sent` reached the server as `remoteId`. A mantra edited while it
 * was on its way stays unsynced, and one deleted meanwhile is queued for
 * deletion, so neither change is lost.
 */
export const markUserNaamSynced = async (sent: Naam, remoteId: number): Promise<void> => {
  const database = await getDatabase();
  const current = await database.execute('SELECT id FROM naam WHERE id = ?', [sent.id]);
  if (current.rows.length === 0) {
    await database.execute(
      'INSERT OR IGNORE INTO deleted_mantra (user_id, remote_id) VALUES (?, ?)',
      [sent.user_id, remoteId],
    );
    return;
  }
  await database.execute(
    `UPDATE naam SET remote_id = ?,
       synced = (name = ? AND mantra = ? AND bead_count = ? AND daily_goal = ?
         AND weekly_goal = ? AND monthly_goal = ? AND yearly_goal = ?)
     WHERE id = ?`,
    [
      remoteId,
      sent.name,
      sent.mantra,
      sent.bead_count,
      sent.daily_goal,
      sent.weekly_goal,
      sent.monthly_goal,
      sent.yearly_goal,
      sent.id,
    ],
  );
};

export const getUnsyncedUserNaams = async (): Promise<Naam[]> => {
  const database = await getDatabase();
  const result = await database.execute(
    `${NAAM_SELECT} WHERE n.user_id = ? AND n.synced = 0`,
    [activeUserId, activeUserId],
  );
  return (result.rows as Naam[]) || [];
};

export const syncUserNaamsFromServer = async (userId: number, remoteNaams: {
  id: number;
  user_id: number;
  name: string;
  mantra: string;
  bead_count: number;
  daily_goal: number;
  weekly_goal: number;
  monthly_goal: number;
  yearly_goal: number;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}[]): Promise<void> => {
  const database = await getDatabase();

  for (const remote of remoteNaams) {
    // Check if this remote naam already exists locally
    const existing = await database.execute(
      'SELECT id, synced FROM naam WHERE remote_id = ? AND user_id = ?',
      [remote.id, userId]
    );

    if (existing.rows.length > 0) {
      if (!existing.rows[0].synced) {
        // Changed on the phone and not sent yet, so the phone's copy stands.
        continue;
      }
      // The default is chosen on the phone, so it is left as it is.
      await database.execute(
        `UPDATE naam
         SET name = ?, mantra = ?, bead_count = ?, daily_goal = ?, weekly_goal = ?,
             monthly_goal = ?, yearly_goal = ?, synced = 1, updated_at = ?
         WHERE remote_id = ? AND user_id = ?`,
        [
          remote.name,
          remote.mantra,
          remote.bead_count,
          remote.daily_goal,
          remote.weekly_goal,
          remote.monthly_goal,
          remote.yearly_goal,
          remote.updated_at,
          remote.id,
          userId,
        ]
      );
    } else {
      // Insert new
      await database.execute(
        `INSERT INTO naam
           (name, mantra, bead_count, daily_goal, weekly_goal, monthly_goal, yearly_goal,
            is_default, user_id, remote_id, synced, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        [
          remote.name,
          remote.mantra,
          remote.bead_count,
          remote.daily_goal,
          remote.weekly_goal,
          remote.monthly_goal,
          remote.yearly_goal,
          remote.is_default ? 1 : 0,
          userId,
          remote.id,
          remote.created_at,
          remote.updated_at,
        ]
      );
    }
  }

  // Mantras deleted elsewhere. One with unsent changes is kept.
  const remoteIds = remoteNaams.map(r => r.id);
  const gone = remoteIds.length
    ? ` AND remote_id NOT IN (${remoteIds.map(() => '?').join(', ')})`
    : '';
  await database.execute(
    `DELETE FROM naam WHERE user_id = ? AND remote_id IS NOT NULL AND synced = 1${gone}`,
    [userId, ...remoteIds],
  );
};

export const getSelectedNaam = async (): Promise<Naam | null> => {
  const database = await getDatabase();
  const result = await database.execute(
    `${NAAM_SELECT} WHERE n.is_selected = 1 AND (n.user_id IS NULL OR n.user_id = ?) LIMIT 1`,
    [activeUserId, activeUserId],
  );
  const rows = result.rows as Naam[];
  if (rows && rows.length > 0) {
    return rows[0];
  }
  return null;
};

export const getSetting = async (key: string): Promise<string | null> => {
  const database = await getDatabase();
  const result = await database.execute(
    'SELECT value FROM settings WHERE key = ?',
    [key],
  );
  const rows = result.rows as {value: string}[];
  if (rows && rows.length > 0) {
    return rows[0].value;
  }
  return null;
};

export const setSetting = async (key: string, value: string): Promise<void> => {
  const database = await getDatabase();
  await database.execute(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [key, value],
  );
};

export const getDailyCounts = async (
  startDate: string,
  endDate: string,
  naamId?: number | null,
  options?: {excludeBackfill?: boolean},
): Promise<{date: string; count: number}[]> => {
  const database = await getDatabase();
  let query =
    'SELECT date, SUM(count) as count FROM count_daily WHERE user_id = ? AND date BETWEEN ? AND ?';
  const params: any[] = [activeUserId, startDate, endDate];
  if (naamId != null) {
    query += ' AND naam_id = ?';
    params.push(naamId);
  }
  if (options?.excludeBackfill) {
    // Beads carried over from before the daily log existed, parked on a date
    // that is not the day they were counted.
    query += ' AND COALESCE(from_backfill, 0) = 0';
  }
  query += ' GROUP BY date ORDER BY date';
  const result = await database.execute(query, params);
  return (result.rows as {date: string; count: number}[]) ?? [];
};

export const recordSession = (
  durationSeconds: number,
  naamId?: number | null,
): Promise<void> => {
  const rounded = Math.max(0, Math.round(durationSeconds));
  const userId = activeUserId;
  writeQueue = writeQueue.then(async () => {
    const database = await getDatabase();
    await database.execute(
      'INSERT INTO sessions (user_id, naam_id, date, duration_seconds) VALUES (?, ?, ?, ?)',
      [userId, naamId ?? null, formatDateKey(new Date()), rounded],
    );
  });
  return writeQueue;
};

export const resetDailyCount = (date: string): Promise<void> => {
  const userId = activeUserId;
  writeQueue = writeQueue.then(async () => {
    const database = await getDatabase();
    const result = await database.execute(
      'SELECT naam_id, SUM(count) as c FROM count_daily WHERE user_id = ? AND date = ? GROUP BY naam_id',
      [userId, date],
    );
    const rows = (result.rows as {naam_id: number; c: number}[]) ?? [];
    for (const row of rows) {
      await database.execute(
        'UPDATE naam_progress SET total_beads = MAX(0, total_beads - ?) WHERE user_id = ? AND naam_id = ?',
        [row.c, userId, row.naam_id],
      );
    }
    await database.execute('DELETE FROM count_daily WHERE user_id = ? AND date = ?', [
      userId,
      date,
    ]);
    if (date === formatDateKey(new Date()) && rows.length > 0) {
      const ids = rows.map(row => Number(row.naam_id)).join(',');
      await database.execute(
        `UPDATE naam_progress SET count = 0 WHERE user_id = ? AND naam_id IN (${ids})`,
        [userId],
      );
    }
  });
  return writeQueue;
};

export const addNaamLog = (
  naamId: number,
  date: string,
  count: number,
): Promise<void> => {
  const userId = activeUserId;
  writeQueue = writeQueue.then(async () => {
    const database = await getDatabase();
    await database.execute(
      `INSERT INTO count_daily (user_id, naam_id, date, count) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, naam_id, date) DO UPDATE SET count = count + excluded.count`,
      [userId, naamId, date, count],
    );
    const addToRunningCount = date === formatDateKey(new Date()) ? count : 0;
    await database.execute(
      `INSERT INTO naam_progress (user_id, naam_id, count, total_beads) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, naam_id) DO UPDATE SET count = count + excluded.count,
         total_beads = total_beads + excluded.total_beads`,
      [userId, naamId, addToRunningCount, count],
    );
  });
  return writeQueue;
};

/**
 * The selected naam's streak: the number of consecutive days on which it
 * completed a full mala.
 *
 * A day counts once that naam has counted its whole mala, so the target is
 * bead_count beads and not a single tap. The naam's own daily_goal is
 * deliberately not used here: a goal of two or more malas made the streak far
 * harder to keep than the one round of japa the day is actually built around, and
 * most naams have no goal set at all, which would otherwise make the day count
 * for nothing.
 *
 * Each day stands on its own, so a mala started before midnight and finished
 * after it counts for neither day.
 *
 * Today not counting yet does not break the streak. Without that, the number
 * would read zero for the whole day before the user had a chance to practise.
 */
export const getStreak = async (
  naam: Pick<Naam, 'id' | 'bead_count'> | null,
): Promise<number> => {
  if (!naam) {
    return 0;
  }

  // Mirrors the counter's own fallback for a naam with no bead count set.
  const goalBeads = naam.bead_count > 0 ? naam.bead_count : 108;

  // Scoped to this naam: the bead count that decides whether a day counts is its
  // own, so another naam's beads must not carry its streak. The backfilled rows
  // are left out because they were not counted on the day they are filed under.
  const daily = await getDailyCounts(
    '1900-01-01',
    formatDateKey(new Date()),
    naam.id,
    {excludeBackfill: true},
  );
  const byDay = new Map<string, number>(
    daily.map(day => [day.date, Number(day.count)]),
  );
  const metGoal = (key: string) => (byDay.get(key) ?? 0) >= goalBeads;

  const cursor = new Date();
  if (!metGoal(formatDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (metGoal(formatDateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
};

export interface NaamJapReminder {
  id: number;
  time: string;
  enabled: number;
}

export const getNaamJapReminders = async (): Promise<NaamJapReminder[]> => {
  const database = await getDatabase();
  await database.execute(
    `CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      time TEXT NOT NULL,
      enabled INTEGER DEFAULT 1
    )`,
  );
  const result = await database.execute('SELECT * FROM reminders ORDER BY id ASC');
  return (result.rows as NaamJapReminder[]) || [];
};

export const addNaamJapReminder = async (time: string): Promise<number> => {
  const database = await getDatabase();
  const result = await database.execute(
    'INSERT INTO reminders (time, enabled) VALUES (?, 1)',
    [time],
  );
  return result.insertId;
};

export const updateNaamJapReminderEnabled = async (
  id: number,
  enabled: boolean,
): Promise<void> => {
  const database = await getDatabase();
  await database.execute('UPDATE reminders SET enabled = ? WHERE id = ?', [
    enabled ? 1 : 0,
    id,
  ]);
};

export const deleteNaamJapReminder = async (id: number): Promise<void> => {
  const database = await getDatabase();
  await database.execute('DELETE FROM reminders WHERE id = ?', [id]);
};

export const getSessionsInRange = async (
  startDate: string,
  endDate: string,
  naamId?: number | null,
): Promise<{date: string; total_seconds: number}[]> => {
  const database = await getDatabase();
  let query =
    'SELECT date, SUM(duration_seconds) as total_seconds FROM sessions WHERE user_id = ? AND date BETWEEN ? AND ?';
  const params: any[] = [activeUserId, startDate, endDate];
  if (naamId != null) {
    query += ' AND naam_id = ?';
    params.push(naamId);
  }
  query += ' GROUP BY date ORDER BY date';
  const result = await database.execute(query, params);
  return (result.rows as {date: string; total_seconds: number}[]) ?? [];
};

// ---------------------------------------------------------------------------
// Sacred Library favourites
// ---------------------------------------------------------------------------

/**
 * Every favourited content id, newest save first.
 *
 * The screens read the whole set at once and keep it in component state, so
 * filling a list of hearts is one query rather than one per row.
 */
export const getFavoriteContentIds = async (): Promise<number[]> => {
  const database = await getDatabase();
  const result = await database.execute(
    'SELECT content_id FROM favorite_content ORDER BY saved_at DESC, content_id DESC',
  );
  return ((result.rows as {content_id: number}[]) ?? []).map(row => row.content_id);
};

/** One reading saved on this phone, newest save first. */
export interface FavoriteContent {
  contentId: number;
  title: string;
  savedAt: string;
}

/**
 * Every saved reading, newest first. The Saved screen reads this so its rows can
 * render straight from local storage; opening one goes to the detail screen,
 * which fetches the entry by id from the backend.
 */
export const getFavoriteContents = async (): Promise<FavoriteContent[]> => {
  const database = await getDatabase();
  const result = await database.execute(
    'SELECT content_id, title, saved_at FROM favorite_content ORDER BY saved_at DESC, content_id DESC',
  );
  return ((result.rows as {
    content_id: number;
    title: string;
    saved_at: string;
  }[]) ?? []).map(row => ({
    contentId: row.content_id,
    title: row.title,
    savedAt: row.saved_at,
  }));
};

/**
 * Adds or removes one favourite and reports the state it ended up in, so the
 * caller can update the heart without a second read.
 *
 * Existence is checked before anything changes: a saved entry is deleted and
 * reported as removed, a missing one is inserted and reported as saved. A failed
 * insert therefore surfaces as "not saved" rather than silently reporting
 * success.
 */
export const toggleFavoriteContent = async (
  contentId: number,
  title: string,
): Promise<boolean> => {
  const database = await getDatabase();

  const existing = await database.execute(
    'SELECT content_id FROM favorite_content WHERE content_id = ?',
    [contentId],
  );
  const wasFavorite = ((existing.rows as {content_id: number}[]) ?? []).length > 0;

  if (wasFavorite) {
    await database.execute('DELETE FROM favorite_content WHERE content_id = ?', [
      contentId,
    ]);
    return false;
  }

  await database.execute(
    'INSERT INTO favorite_content (content_id, title) VALUES (?, ?)',
    [contentId, title],
  );
  return true;
};
