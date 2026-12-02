import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const REMEMBER_KEY = 'scola-remember';

export function setRemember(keep: boolean) {
  try { localStorage.setItem(REMEMBER_KEY, keep ? '1' : '0'); } catch {}
}

const authStorage = createJSONStorage(() => ({
  getItem: (name: string) => localStorage.getItem(name) ?? sessionStorage.getItem(name),
  setItem: (name: string, value: string) => {
    const keep = localStorage.getItem(REMEMBER_KEY) !== '0';
    (keep ? localStorage : sessionStorage).setItem(name, value);
    (keep ? sessionStorage : localStorage).removeItem(name);
  },
  removeItem: (name: string) => {
    localStorage.removeItem(name);
    sessionStorage.removeItem(name);
  },
}));

interface User {
  id: number;
  email: string;
  nickname: string;
  avatar?: string | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  _hasHydrated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      _hasHydrated: false,
      setAuth: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),
      isAuthenticated: () => !!get().token,
    }),
    {
      name: 'scola-auth',
      storage: authStorage,
      onRehydrateStorage: () => (state) => {
        if (state) state._hasHydrated = true;
      },
    }
  )
);
