import { FoodItem, foodLogKey } from './food';
import { save } from './outbox';
import { updateKey } from './userData';

// Writes shared with the Android app: the day's log, the "recent foods" library and the streak days.
// Log changes go through the offline queue, so a dropped connection never loses a logged meal.

export async function addItems(uid: string, day: string, items: FoodItem[]): Promise<FoodItem[]> {
  const { value } = await save<FoodItem[]>(uid, { key: foodLogKey(day), op: 'append', items });
  // Best effort, as on Android: a failure here must not lose the logged food.
  await Promise.allSettled([
    updateKey<FoodItem[]>(uid, 'food-library', (cur) => addToLibrary(Array.isArray(cur) ? cur : [], items)),
    markActive(uid, day),
  ]);
  return value;
}

// Removes exactly that entry, matched by content (not position), so an item added meanwhile on another
// phone can't shift the index and delete the wrong food.
export async function removeItem(uid: string, day: string, item: FoodItem): Promise<FoodItem[]> {
  return (await save<FoodItem[]>(uid, { key: foodLogKey(day), op: 'replace', orig: item, next: null })).value;
}

export const sameItem = (a: FoodItem, b: FoodItem) =>
  a.name === b.name && a.slot === b.slot && a.kcal === b.kcal && a.p === b.p && a.c === b.c && a.f === b.f;

// Streak day, as Android's $e().
export function markActive(uid: string, day: string) {
  return save(uid, { key: 'active-days', op: 'setField', field: day, value: true });
}

// Android's food-library: newest first, unique by name (case-insensitive), at most 24.
export function addToLibrary(lib: FoodItem[], items: FoodItem[]): FoodItem[] {
  let out = lib;
  for (const it of items) {
    out = out.filter((x) => String(x.name).toLowerCase() !== it.name.toLowerCase());
    out.unshift(it);
  }
  return out.slice(0, 24);
}
