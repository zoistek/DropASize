import en from '../../locales/en.json';
import {
  addPhotoSet, CheckIn, CI_OPTIONS, currentWeight, editCheckIn, habitDays, kgDown, measureCheck, newCheckIn, PhotoSet, photoDate,
  replaceEntry, streak, weightSeries,
} from '../tracking';

const form = { weight: '72.4', week: 'pretty good', energy: 'okay', sleep: 'good', cravings: 'manageable', win: ' walked ', struggle: '', reflection: '', nextFocus: 'water' };

describe('check-ins', () => {
  it('makes an Android-shaped check-in', () => {
    const ci = newCheckIn(form, 72.4, new Date(2026, 10, 23, 9));
    expect(ci).toEqual({
      date: '23 Nov', iso: '2026-11-23', weight: 72.4, week: 'pretty good', energy: 'okay', sleep: 'good', cravings: 'manageable',
      win: 'walked', struggle: '', reflection: '', nextFocus: 'water',
    });
  });
  it('edits keep date and iso', () => {
    const ci = newCheckIn(form, 72.4, new Date(2026, 10, 23));
    expect(editCheckIn(ci, { ...form, week: 'up and down' }, 71)).toMatchObject({ iso: '2026-11-23', week: 'up and down', weight: 71 });
  });
  it('edit/delete find the entry by content, never by position', () => {
    const a = { iso: '2026-11-01', weight: 80 } as CheckIn;
    const b = { iso: '2026-11-08', weight: 79 } as CheckIn;
    const added = { iso: '2026-10-01', weight: 81 } as CheckIn; // came from Android in the meantime, at the front
    expect(replaceEntry([added, a, b], a, null)).toEqual([added, b]);
    expect(replaceEntry([added, a, b], b, { ...b, weight: 78 })).toEqual([added, a, { ...b, weight: 78 }]);
    expect(replaceEntry([a], b, null)).toEqual([a]); // already gone: nothing else touched
    expect(replaceEntry(null, a, null)).toEqual([]);
  });
  it('every option has a label in every position', () => {
    for (const k of Object.keys(CI_OPTIONS) as (keyof typeof CI_OPTIONS)[]) expect((en.ci as Record<string, string[]>)[k]).toHaveLength(CI_OPTIONS[k].length);
  });
});

describe('measurements (Android ntMeasureCheck cases)', () => {
  const ok = (m: Record<string, string>, u: 'cm' | 'in') => (measureCheck(m, u) as { cm: Record<string, number> }).cm;
  const bad = (m: Record<string, string>, u: 'cm' | 'in') => (measureCheck(m, u) as { error: { key: string } }).error;
  it('skips blanks and stores inches as cm', () => {
    expect(ok({ waist: '82', hips: '98.5', chest: '', arm: '30', thigh: '55' }, 'cm')).toEqual({ waist: 82, hips: 98.5, arm: 30, thigh: 55 });
    expect(ok({ waist: '32', arm: '12' }, 'in')).toEqual({ waist: 81.3, arm: 30.5 });
  });
  it('refuses impossible sizes with exact limits, in the unit used', () => {
    for (const [k, v, u] of [['waist', '500', 'cm'], ['waist', '5', 'cm'], ['hips', '300', 'cm'], ['chest', '250', 'cm'], ['arm', '150', 'cm'], ['thigh', '2', 'cm'], ['waist', '100', 'in'], ['arm', '60', 'in']] as const)
      expect(bad({ [k]: v }, u).key).toBe(u === 'in' ? 'track.mRangeIn' : 'track.mRangeCm');
    expect(ok({ waist: '40' }, 'cm').waist).toBe(40);
    expect(ok({ waist: '200' }, 'cm').waist).toBe(200);
    expect(bad({ waist: '39.9' }, 'cm')).toBeTruthy();
    expect(bad({ waist: '200.1' }, 'cm')).toBeTruthy();
    for (const v of ['abc', '0', '-5']) expect(bad({ waist: v }, 'cm').key).toBe('track.mNumber');
  });
});

describe('photo date (Android ntPhotoDate cases)', () => {
  const T = '2026-11-19';
  it('blank = today; past and today allowed', () => {
    expect(photoDate('', T)).toEqual({ date: T });
    expect(photoDate('2026-10-01', T)).toEqual({ date: '2026-10-01' });
    expect(photoDate(T, T)).toEqual({ date: T });
  });
  it('refuses future, malformed and unrealistic dates', () => {
    expect(photoDate('2026-11-20', T)).toEqual({ error: { key: 'track.dateFuture' } });
    expect(photoDate('19/11/2026', T)).toEqual({ error: { key: 'track.dateInvalid' } });
    expect(photoDate('2026-13-45', T)).toEqual({ error: { key: 'track.dateInvalid' } });
    expect(photoDate('2026-02-30', T)).toEqual({ error: { key: 'track.dateInvalid' } });
    expect(photoDate('1980-01-01', T)).toEqual({ error: { key: 'track.dateOld' } });
  });
});

describe('photo sets', () => {
  const s = (id: number, date: string): PhotoSet => ({ id, date, poses: {}, m: {}, weight: null });
  it('keeps date order and caps at 14, always keeping the first', () => {
    let list: PhotoSet[] = [];
    for (let i = 0; i < 20; i++) list = addPhotoSet(list, s(i, `2026-01-${String(i + 1).padStart(2, '0')}`));
    expect(list).toHaveLength(14);
    expect(list[0]!.id).toBe(0);
    expect(list[13]!.id).toBe(19);
    expect(addPhotoSet([s(2, '2026-02-01')], s(1, '2026-01-01')).map((x) => x.id)).toEqual([1, 2]);
  });
  it('weight comes from the latest check-in, else the profile', () => {
    expect(currentWeight([{ weight: 80 } as CheckIn, { weight: 78 } as CheckIn], '90')).toBe(78);
    expect(currentWeight([], '90')).toBe(90);
    expect(currentWeight(null, undefined)).toBeNull();
  });
});

describe('progress', () => {
  const now = new Date(2026, 10, 23, 10);
  it('streak counts back from today, or from yesterday if today is not active yet', () => {
    expect(streak({ '2026-11-23': true, '2026-11-22': true, '2026-11-20': true }, now)).toBe(2);
    expect(streak({ '2026-11-22': true, '2026-11-21': true }, now)).toBe(2);
    expect(streak({ '2026-11-21': true }, now)).toBe(0);
    expect(streak(null, now)).toBe(0);
  });
  it('weight series is sorted and skips bad rows; kgDown only counts losses', () => {
    const list = [{ iso: '2026-11-08', weight: 79 }, { iso: '2026-11-01', weight: 80 }, { iso: '', weight: 70 }, { iso: '2026-11-15', weight: 0 }] as CheckIn[];
    expect(weightSeries(list)).toEqual([{ day: '2026-11-01', kg: 80 }, { day: '2026-11-08', kg: 79 }]);
    expect(kgDown('82', [{ weight: 79.55 } as CheckIn])).toBe(2.5);
    expect(kgDown('70', [{ weight: 79 } as CheckIn])).toBe(0);
  });
  it('habit history: valid days with something done, newest first', () => {
    expect(habitDays({ '2026-11-01': { water: 3 }, '2026-11-02': { move: true }, '2026-11-03': {}, junk: { water: 9 } }).map((d) => d.day)).toEqual(['2026-11-02', '2026-11-01']);
  });
});

describe('review fixes (round 2)', () => {
  const a = { iso: '2026-01-01', weight: 80 } as never;
  it('an edit to a check-in changed on another phone is refused, not silently dropped', () => {
    expect(() => replaceEntry([], a, { ...(a as object), weight: 79 } as never)).toThrow('changed_elsewhere');
  });
});
