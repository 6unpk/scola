import { useSyncExternalStore } from 'react';
import * as SecureStore from 'expo-secure-store';

export type AuthUser = { id: number; email: string; nickname: string; avatar?: string | null };
type Auth = { token: string; user: AuthUser | null } | null;

const KEY = 'scola-auth';
let current: Auth = null;
const listeners = new Set<() => void>();

function set(next: Auth) {
  if (next?.token === current?.token && next?.user?.nickname === current?.user?.nickname) return;
  current = next;
  listeners.forEach((l) => l());
  (next ? SecureStore.setItemAsync(KEY, JSON.stringify(next)) : SecureStore.deleteItemAsync(KEY)).catch(() => {});
}

SecureStore.getItemAsync(KEY)
  .then((raw) => { if (raw && !current) set(JSON.parse(raw)); })
  .catch(() => {});

export function syncFromWeb(raw: string | null) {
  try {
    const state = raw ? JSON.parse(raw)?.state : null;
    set(state?.token ? { token: state.token, user: state.user ?? null } : null);
  } catch {
    set(null);
  }
  return !!current;
}

export function onAuthChange(listener: () => void) {
  listeners.add(listener);
}

export function clearAuth() {
  set(null);
}

export function getToken() {
  return current?.token ?? null;
}

export function useAuth() {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
    () => current,
  );
}

export const AUTH_BRIDGE = `(function(){var last;function tick(){var v=null;try{v=localStorage.getItem('${KEY}')}catch(e){}if(v!==last){last=v;window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(JSON.stringify({type:'auth',value:v}))}}tick();setInterval(tick,1000)})();true;`;
