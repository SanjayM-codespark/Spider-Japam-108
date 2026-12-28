/**
 * A user's own mantras going to the server and coming back. The database is a
 * real SQLite one (Node's), so the columns and unique indexes are checked too.
 */
jest.mock('@op-engineering/op-sqlite', () => ({
  open: () => {
    const {DatabaseSync} = (globalThis as any).process.getBuiltinModule('node:sqlite');
    const db = new DatabaseSync(':memory:');
    return {
      execute: async (sql: string, params: unknown[] = []) => {
        const statement = db.prepare(sql);
        if (/^\s*(select|pragma)/i.test(sql)) {
          return {rows: statement.all(...params)};
        }
        const done = statement.run(...params);
        return {rows: [], insertId: Number(done.lastInsertRowid)};
      },
    };
  },
}));

type Mantra = {id: number; name: string; mantra: string; [key: string]: unknown};

let server: Mantra[] = [];
let nextId = 1;
let online = true;

const reply = (body: unknown, status = 200) => ({
  ok: status < 300,
  status,
  json: async () => body,
});

beforeEach(() => {
  jest.resetModules();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  server = [];
  nextId = 1;
  online = true;
  (globalThis as any).fetch = jest.fn(async (url: string, init: any = {}) => {
    if (!online) {
      throw new Error('offline');
    }
    const method = init.method ?? 'GET';
    const id = Number(url.split('/auth/mantras/')[1]);
    const body = init.body ? JSON.parse(init.body) : {};
    if (method === 'GET') {
      return reply({success: true, mantras: server.map(m => ({...m}))});
    }
    if (method === 'POST') {
      const mantra = {is_default: false, ...body, id: nextId++};
      server.push(mantra);
      return reply({success: true, mantra});
    }
    if (method === 'PUT') {
      server = server.map(m => (m.id === id ? {...m, ...body} : m));
    } else {
      server = server.filter(m => m.id !== id);
    }
    return reply({success: true});
  });
});

/** A signed in user on a freshly opened app. */
const start = async () => {
  const db = require('../src/database/database');
  const api = require('../src/services/api');
  await db.setActiveUser(5);
  const add = (name: string) => db.addUserNaam(5, name, `${name} mantra`, 108, 0, 0, 0, 0);
  const mine = async () => db.getUserNaams();
  const sync = () => api.syncUserNaams('token');
  return {db, api, add, mine, sync};
};

const names = (rows: {name: string}[]) => rows.map(r => r.name).sort();

const onServer = (name: string, extra: object = {}): Mantra => ({
  id: nextId++,
  name,
  mantra: `${name} mantra`,
  bead_count: 108,
  daily_goal: 0,
  weekly_goal: 0,
  monthly_goal: 0,
  yearly_goal: 0,
  is_default: false,
  created_at: '2026-01-01',
  updated_at: '2026-01-01',
  ...extra,
});

it('brings the server mantras to a phone that has none', async () => {
  const {sync, mine} = await start();
  server = [onServer('Rama'), onServer('Shiva')];

  expect((await sync()).success).toBe(true);
  expect(names(await mine())).toEqual(['Rama', 'Shiva']);
});

it('keeps a mantra whose number a library mantra already has', async () => {
  const {db, sync, mine} = await start();
  await db.upsertRemoteNaams([
    {
      remoteId: 1,
      name: 'Gayatri',
      mantra: 'om',
      beadCount: 108,
      dailyGoal: 0,
      weeklyGoal: 0,
      monthlyGoal: 0,
      yearlyGoal: 0,
    },
  ]);
  server = [onServer('Rama')];

  expect((await sync()).success).toBe(true);
  expect(names(await mine())).toEqual(['Rama']);
  expect(names(await db.getAllNaams())).toEqual(['Gayatri', 'Rama']);
});

it('sends what was added offline once, however often it syncs', async () => {
  const {add, sync, mine} = await start();
  online = false;
  await add('Rama');
  expect((await sync()).success).toBe(false);

  online = true;
  await Promise.all([sync(), sync()]);

  expect(names(server)).toEqual(['Rama']);
  expect(names(await mine())).toEqual(['Rama']);
});

it('links to a copy the server already has instead of adding another', async () => {
  const {add, sync, mine} = await start();
  server = [onServer('Rama')];
  await add('Rama');

  await sync();

  expect(server).toHaveLength(1);
  expect(await mine()).toHaveLength(1);
});

it('sends an offline edit, under the server number, before downloading', async () => {
  const {db, add, sync, mine} = await start();
  server = [onServer('Other')];
  const localId = await add('Rama');
  await sync();

  online = false;
  await db.updateUserNaam(localId, 'Sita Rama', 'new', 54, 0, 0, 0, 0);
  online = true;
  await sync();

  expect(names(server)).toEqual(['Other', 'Sita Rama']);
  expect(names(await mine())).toEqual(['Other', 'Sita Rama']);
});

it('deletes on the server what was deleted offline, and it stays deleted', async () => {
  const {db, add, sync, mine} = await start();
  const localId = await add('Rama');
  await sync();

  online = false;
  await db.deleteUserNaam(localId);
  await sync();
  online = true;
  await sync();

  expect(server).toEqual([]);
  expect(await mine()).toEqual([]);
});

it('removes a mantra that was deleted on another device', async () => {
  const {add, sync, mine} = await start();
  await add('Rama');
  await sync();

  server = [];
  await sync();

  expect(await mine()).toEqual([]);
});

it('keeps the default chosen on the phone', async () => {
  const {db, add, sync, mine} = await start();
  const localId = await add('Rama');
  await sync();
  await db.setUserNaamDefault(5, localId);

  await sync();

  expect((await mine())[0].is_default).toBe(1);
});
