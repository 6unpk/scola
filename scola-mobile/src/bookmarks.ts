import { useSyncExternalStore } from 'react';
import { fetchBookmarks, setBookmark, type SearchPlace } from './api';
import { getToken, onAuthChange } from './auth';

type Snapshot = { places: SearchPlace[]; ids: Set<number> };

let snapshot: Snapshot = { places: [], ids: new Set() };
const listeners = new Set<() => void>();

function publish(places: SearchPlace[]) {
  snapshot = { places, ids: new Set(places.map((p) => p.id)) };
  listeners.forEach((l) => l());
}

export async function refreshBookmarks() {
  if (!getToken()) {
    publish([]);
    return;
  }
  try {
    publish(await fetchBookmarks());
  } catch {}
}

onAuthChange(refreshBookmarks);

export async function toggleBookmark(place: SearchPlace) {
  const before = snapshot.places;
  const on = !snapshot.ids.has(place.id);
  publish(on ? [place, ...before] : before.filter((p) => p.id !== place.id));
  try {
    await setBookmark(place.id, on);
  } catch {
    publish(before);
  }
}

export function useBookmarks() {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
    () => snapshot,
  );
}
