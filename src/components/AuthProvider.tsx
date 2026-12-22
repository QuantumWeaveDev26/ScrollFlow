"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  provider: "email" | "google";
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  favorites: string[];
  refresh: () => Promise<void>;
  toggleFavorite: (itemId: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  favorites: [],
  refresh: async () => {},
  toggleFavorite: async () => {},
  logout: async () => {},
});

const LOCAL_FAV_KEY = "scrollflow_favorites_v1";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
        if (Array.isArray(data.favorites)) {
          setFavorites(data.favorites);
        } else if (!data.user && typeof window !== "undefined") {
          const saved = window.localStorage.getItem(LOCAL_FAV_KEY);
          if (saved) setFavorites(JSON.parse(saved));
        }
      }
    } catch {
      if (typeof window !== "undefined") {
        const saved = window.localStorage.getItem(LOCAL_FAV_KEY);
        if (saved) setFavorites(JSON.parse(saved));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (cancelled) return;
        if (res.ok) {
          const data = await res.json();
          if (cancelled) return;
          setUser(data.user ?? null);
          if (Array.isArray(data.favorites)) {
            setFavorites(data.favorites);
          } else if (!data.user && typeof window !== "undefined") {
            const saved = window.localStorage.getItem(LOCAL_FAV_KEY);
            if (saved) setFavorites(JSON.parse(saved));
          }
        }
      } catch {
        if (!cancelled && typeof window !== "undefined") {
          const saved = window.localStorage.getItem(LOCAL_FAV_KEY);
          if (saved) setFavorites(JSON.parse(saved));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleFavorite = useCallback(
    async (itemId: string) => {
      setFavorites((prev) => {
        const next = prev.includes(itemId)
          ? prev.filter((id) => id !== itemId)
          : [...prev, itemId];
        if (!user && typeof window !== "undefined") {
          window.localStorage.setItem(LOCAL_FAV_KEY, JSON.stringify(next));
        }
        return next;
      });

      if (user) {
        try {
          const res = await fetch("/api/favorites", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ itemId }),
          });
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.favorites)) {
              setFavorites(data.favorites);
            }
          }
        } catch {
          // Keep optimistic local state on transient failure
        }
      }
    },
    [user]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(LOCAL_FAV_KEY);
      setFavorites(saved ? JSON.parse(saved) : []);
    } else {
      setFavorites([]);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, favorites, refresh, toggleFavorite, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
