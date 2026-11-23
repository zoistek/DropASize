import { FoodItem, foodLogKey } from './food';
import { updateKey } from './userData';

// Writes shared with the Android app: the day's log, the "recent foods" library and the streak days.

export async function addItems(uid: string, day: string, items: FoodItem[]): Promise<FoodItem[]> {
  const log = await updateKey<FoodItem[]>(uid, foodLogKey(day), (cur) => [...(Array.isArray(cur) ? cur : []), ...items]);
  // Best effort, as on Android: a failure here must not lose the logged food.
  await Promise.allSettled([
    updateKey<FoodItem[]>(uid, 'food-library', (cur) => addToLibrary(Array.isArray(cur) ? cur : [], items)),
    markActive(uid, day),
  ]);
  return log;
}

// Streak day, as Android's $e(): written once per day.
export function markActive(uid: string, day: string) {
  return updateKey<Record<string, boolean>>(uid, 'active-days', (cur) => ({ ...(cur ?? {}), [day]: true }));
}

// Removes exactly one entry. Matched by content, not position, so an item added meanwhile on
// another phone can't shift the index and delete the wrong food.
export async function removeItem(uid: string, day: string, item: FoodItem): Promise<FoodItem[]> {
  return updateKey<FoodItem[]>(uid, foodLogKey(day), (cur) => {
    const list = Array.isArray(cur) ? [...cur] : [];
    const i = list.findIndex((x) => sameItem(x, item));
    if (i >= 0) list.splice(i, 1);
    return list;
  });
}

export const sameItem = (a: FoodItem, b: FoodItem) =>
  a.name === b.name && a.slot === b.slot && a.kcal === b.kcal && a.p === b.p && a.c === b.c && a.f === b.f;

// Android's food-library: newest first, unique by name (case-insensitive), at most 24.
export function addToLibrary(lib: FoodItem[], items: FoodItem[]): FoodItem[] {
  let out = lib;
  for (const it of items) {
    out = out.filter((x) => String(x.name).toLowerCase() !== it.name.toLowerCase());
    out.unshift(it);
  }
  return out.slice(0, 24);
}
