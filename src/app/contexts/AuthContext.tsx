import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, type ProfileRow } from '../../lib/supabase';

type AuthContextValue = {
  user: User | null;
  session: Session | null;
  profile: ProfileRow | null;
  isLoading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadProfileByUserId = async (userId: string | null) => {
    if (!userId) {
      setProfile(null);
      return;
    }

    const { data: profileRow } = await supabase
      .from('profiles')
      .select('id, phone_number, full_name, gender, age_range, region, created_at')
      .eq('id', userId)
      .maybeSingle();

    setProfile((profileRow as ProfileRow | null) ?? null);
  };

  const refreshProfile = async () => {
    await loadProfileByUserId(user?.id ?? null);
  };

  useEffect(() => {
    let mounted = true;

    const loadingTimeout = window.setTimeout(() => {
      if (mounted) {
        setIsLoading(false);
      }
    }, 8000);

    void supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;

      const nextSession = data.session ?? null;
      const nextUser = nextSession?.user ?? null;

      setSession(nextSession);
      setUser(nextUser);

      if (nextUser?.id) {
        await loadProfileByUserId(nextUser.id);
      } else {
        setProfile(null);
      }

      setIsLoading(false);
    }).catch(() => {
      if (mounted) {
        setProfile(null);
        setSession(null);
        setUser(null);
        setIsLoading(false);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      const nextUser = nextSession?.user ?? null;

      setSession(nextSession ?? null);
      setUser(nextUser);
      setIsLoading(false);

      if (nextUser?.id) {
        void loadProfileByUserId(nextUser.id);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      window.clearTimeout(loadingTimeout);
      sub.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  const value = useMemo(
    () => ({ user, session, profile, isLoading, refreshProfile, signOut }),
    [user, session, profile, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
