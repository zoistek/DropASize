const mockFiles = new Map<string, unknown>();
const mockServer = new Map<string, unknown>();
let mockOnline = true;
let mockDiskFull = false;
let mockConflict = false;
let mockUnreadable = false;
jest.mock('../cache', () => ({
  readCache: async (uid: string, k: string) => (mockFiles.has(`${uid}/${k}`) ? mockFiles.get(`${uid}/${k}`) : null),
  readCacheStrict: async (uid: string, k: string) => {
    if (mockUnreadable) throw new Error('read failed');
    return mockFiles.has(`${uid}/${k}`) ? mockFiles.get(`${uid}/${k}`) : null;
  },
  writeCache: async (uid: string, k: string, v: unknown) => void mockFiles.set(`${uid}/${k}`, v),
  writeCacheStrict: async (uid: string, k: string, v: unknown) => {
    if (mockDiskFull) throw new Error('disk full');
    mockFiles.set(`${uid}/${k}`, v);
  },
  clearCache: () => mockFiles.clear(),
}));
jest.mock('../userData', () => ({
  decode: (v: unknown) => v,
  isOffline: (e: unknown) => /network request failed/i.test(String((e as Error)?.message)),
  updateKey: async (uid: string, key: string, change: (c: unknown) => unknown) => {
    if (!mockOnline) throw new TypeError('Network request failed');
    if (mockConflict) throw new Error('conflict');
    const next = change(mockServer.get(`${uid}/${key}`) ?? null);
    mockServer.set(`${uid}/${key}`, next);
    return next;
  },
}));

import { applyOp, flush, pending, save, setActiveUser, withPending } from '../outbox';

beforeEach(() => {
  mockFiles.clear();
  mockServer.clear();
  mockOnline = true;
  mockDiskFull = false;
  mockConflict = false;
  mockUnreadable = false;
  setActiveUser('u');
});

describe('applyOp', () => {
  it('append / set / setField / mergeField / deleteField', () => {
    expect(applyOp(null, { key: 'k', op: 'append', items: [1] })).toEqual([1]);
    expect(applyOp([0], { key: 'k', op: 'append', items: [1, 2] })).toEqual([0, 1, 2]);
    expect(applyOp([1], { key: 'k', op: 'set', value: [] })).toEqual([]);
    expect(applyOp({ a: true }, { key: 'k', op: 'setField', field: 'b', value: true })).toEqual({ a: true, b: true });
    expect(applyOp({ d: { water: 2, move: true } }, { key: 'k', op: 'mergeField', field: 'd', patch: { water: 3 } })).toEqual({ d: { water: 3, move: true } });
    expect(applyOp(null, { key: 'k', op: 'mergeField', field: 'd', patch: { kind: true } })).toEqual({ d: { kind: true } });
    expect(applyOp({ a: 1, b: 2 }, { key: 'k', op: 'deleteField', field: 'a' })).toEqual({ b: 2 });
  });
  it('replace / removeId / addPhotoSet', () => {
    expect(applyOp([{ x: 1 }, { x: 2 }], { key: 'k', op: 'replace', orig: { x: 1 }, next: null })).toEqual([{ x: 2 }]);
    expect(applyOp([{ x: 1 }], { key: 'k', op: 'replace', orig: { x: 1 }, next: { x: 9 } })).toEqual([{ x: 9 }]);
    expect(applyOp([{ id: 1 }, { id: 2 }], { key: 'k', op: 'removeId', id: 1 })).toEqual([{ id: 2 }]);
    const set = { id: 5, date: '2026-01-01', poses: {}, m: {}, weight: null };
    expect(applyOp(null, { key: 'k', op: 'addPhotoSet', set })).toEqual([set]);
  });
});

describe('offline queue', () => {
  it('online: saves straight to the server', async () => {
    const r = await save('u', { key: 'log', op: 'append', items: ['a'] });
    expect(r).toEqual({ value: ['a'], queued: false });
    expect(await pending('u')).toEqual([]);
  });

  it('offline: queues, shows it on the phone, then replays onto the latest server data', async () => {
    mockFiles.set('u/log', ['a']);
    mockOnline = false;
    const r = await save('u', { key: 'log', op: 'append', items: ['b'] });
    expect(r).toEqual({ value: ['a', 'b'], queued: true });
    expect(mockFiles.get('u/log')).toEqual(['a', 'b']);
    expect(await pending('u')).toHaveLength(1);

    mockServer.set('u/log', ['a', 'from-android']); // written on another phone meanwhile
    expect(await flush('u')).toBe(1); // still offline → kept
    mockOnline = true;
    expect(await flush('u')).toBe(0);
    expect(mockServer.get('u/log')).toEqual(['a', 'from-android', 'b']); // nothing overwritten
    expect(await pending('u')).toEqual([]);
  });

  it('keeps order and stops at the first network failure', async () => {
    mockOnline = false;
    await save('u', { key: 'h', op: 'setField', field: 'x', value: 1 });
    await save('u', { key: 'h', op: 'deleteField', field: 'x' });
    expect(await pending('u')).toHaveLength(2);
    mockOnline = true;
    await flush('u');
    expect(mockServer.get('u/h')).toEqual({});
  });
});

describe('queue safety (review fixes)', () => {
  it('a replayed photo set is not added twice', () => {
    const set = { id: 5, date: '2026-01-01', poses: {}, m: {}, weight: null };
    expect(applyOp([set], { key: 'k', op: 'addPhotoSet', set })).toEqual([set]);
  });

  it('append can keep only the newest N', () => {
    expect(applyOp([1, 2, 3], { key: 'k', op: 'append', items: [4], max: 3 })).toEqual([2, 3, 4]);
  });

  it('keeps a change after repeated conflicts instead of dropping it', async () => {
    mockOnline = false;
    await save('u', { key: 'h', op: 'setField', field: 'x', value: 1 });
    mockOnline = true;
    mockConflict = true;
    expect(await flush('u')).toBe(1);
    mockConflict = false;
    expect(await flush('u')).toBe(0);
    expect(mockServer.get('u/h')).toEqual({ x: 1 });
  });

  it('a new save waits behind older queued changes for the same key', async () => {
    mockOnline = false;
    await save('u', { key: 'c', op: 'append', items: ['old'] });
    mockOnline = true;
    const r = await save('u', { key: 'c', op: 'set', value: [] }); // e.g. "clear all" after an offline add
    expect(r.queued).toBe(false);
    expect(mockServer.get('u/c')).toEqual([]); // the clear wins, the old add can't come back later
    expect(await pending('u')).toEqual([]);
  });

  it('reports failure when the change cannot be kept on the phone', async () => {
    mockOnline = false;
    mockDiskFull = true;
    await expect(save('u', { key: 'k', op: 'set', value: 1 })).rejects.toThrow();
  });

  it('stops replaying once the member signs out', async () => {
    mockOnline = false;
    await save('u', { key: 'k', op: 'set', value: 1 });
    mockOnline = true;
    setActiveUser(null);
    expect(await flush('u')).toBe(1);
    expect(mockServer.has('u/k')).toBe(false);
  });

  it('saves made during a replay are not lost', async () => {
    mockOnline = false;
    await save('u', { key: 'a', op: 'set', value: 1 });
    mockOnline = true;
    const [, r] = await Promise.all([flush('u'), save('u', { key: 'b', op: 'set', value: 2 })]);
    expect(r.queued).toBe(false);
    expect(mockServer.get('u/a')).toBe(1);
    expect(mockServer.get('u/b')).toBe(2);
    expect(await pending('u')).toEqual([]);
  });
});

describe('queue safety (round 2)', () => {
  it('an unreadable queue is never replaced by a new one', async () => {
    mockOnline = false;
    await save('u', { key: 'k', op: 'set', value: 1 });
    mockUnreadable = true;
    await expect(save('u', { key: 'k2', op: 'set', value: 2 })).rejects.toThrow();
    mockUnreadable = false;
    expect(await pending('u')).toHaveLength(1);
  });

  it('screens see changes that are still waiting to be sent', async () => {
    mockOnline = false;
    await save('u', { key: 'log', op: 'append', items: ['b'] });
    expect(await withPending('u', 'log', ['a'])).toEqual(['a', 'b']);
    expect(await withPending('u', 'other', ['x'])).toEqual(['x']);
  });

  it('after a partial replay the phone copy still includes what is left', async () => {
    mockOnline = false;
    await save('u', { key: 'log', op: 'append', items: ['A'] });
    await save('u', { key: 'stop', op: 'set', value: 1 });
    await save('u', { key: 'log', op: 'append', items: ['B'] });
    mockOnline = true;
    let calls = 0;
    const real = jest.requireMock('../userData').updateKey;
    jest.requireMock('../userData').updateKey = async (...a: Parameters<typeof real>) => {
      if (++calls > 1) throw new TypeError('Network request failed');
      return real(...a);
    };
    await flush('u');
    jest.requireMock('../userData').updateKey = real;
    expect(mockServer.get('u/log')).toEqual(['A']);
    expect(mockFiles.get('u/log')).toEqual(['A', 'B']);
  });
});
