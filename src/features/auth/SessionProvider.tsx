import { supabase } from '@/core/supabase/client';
import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

type SessionContextValue = {
  session: Session | null;
  loading: boolean;
  offline: boolean; // sin sesión, pero este celular ya tuvo una cuenta
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

// Marca local: "en este celular ya se inició sesión alguna vez"
const ACCOUNT_KEY = 'mb_had_session';

function readFlag() {
  try {
    return localStorage.getItem(ACCOUNT_KEY) === '1';
  } catch {
    return false;
  }
}

function writeFlag(on: boolean) {
  try {
    if (on) localStorage.setItem(ACCOUNT_KEY, '1');
    else localStorage.removeItem(ACCOUNT_KEY);
  } catch {
    // sin almacenamiento: no pasa nada, solo no se recuerda
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [hadAccount, setHadAccount] = useState(readFlag);

  useEffect(() => {
    let active = true;

    // Sin red, getSession puede quedarse esperando: no dejamos la pantalla en blanco para siempre
    const timeout = setTimeout(() => {
      if (active) setLoading(false);
    }, 4000);

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      clearTimeout(timeout);
      setSession(data.session);
      setLoading(false);
    });

    // Solo guardar el estado aquí: llamar a otras funciones de Supabase dentro de este aviso puede bloquearlo
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setLoading(false);
    });

    return () => {
      active = false;
      clearTimeout(timeout);
      sub.subscription.unsubscribe();
    };
  }, []);

  // Cuando hay sesión, se recuerda que este celular ya tiene una cuenta
  useEffect(() => {
    if (session) {
      writeFlag(true);
      setHadAccount(true);
    }
  }, [session]);

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      loading,
      offline: !session && hadAccount,
      signOut: async () => {
        try {
          await supabase.auth.signOut();
        } finally {
          // aunque no haya internet, cerrar sesión debe funcionar
          writeFlag(false);
          setHadAccount(false);
          setSession(null);
        }
      },
    }),
    [session, loading, hadAccount]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession debe usarse dentro de SessionProvider');
  return ctx;
}