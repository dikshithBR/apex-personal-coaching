import { useEffect, useState } from 'react';
import { AuthPage } from './components/AuthPage';
import { DashboardPlaceholder } from './components/DashboardPlaceholder';
import { supabase } from './lib/supabase';
import { fetchUserProfile, signOut } from './services/authService';

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadInitialSession() {
      const {
        data: { session: initialSession },
      } = await supabase.auth.getSession();

      if (!active) return;
      setSession(initialSession);

      if (initialSession?.user) {
        try {
          const userProfile = await fetchUserProfile(initialSession.user);
          if (active) setProfile(userProfile);
        } catch {
          if (active) setProfile(null);
        }
      }
      if (active) setLoading(false);
    }

    loadInitialSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
      } else if (event === 'SIGNED_OUT') {
        setRecoveryMode(false);
      }

      setSession(nextSession);

      if (nextSession?.user) {
        try {
          const userProfile = await fetchUserProfile(nextSession.user);
          if (active) setProfile(userProfile);
        } catch {
          if (active) setProfile(null);
        }
        if (window.location.hash !== '#/dashboard' && event !== 'PASSWORD_RECOVERY') {
          window.location.hash = '#/dashboard';
        }
      } else {
        setProfile(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      window.location.hash = '#/login';
    } finally {
      setSigningOut(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-[calc(100vh-2rem)] flex items-center justify-center">
        <div className="px-4 py-2.5 rounded-xl bg-[#0f1b35] border border-white/[0.08] text-xs font-medium text-slate-300">
          Connecting to Apex Coaching Portal...
        </div>
      </main>
    );
  }

  if (recoveryMode) {
    return <AuthPage initialMode="reset" />;
  }

  if (session?.user) {
    return (
      <DashboardPlaceholder
        profile={profile}
        user={session.user}
        onSignOut={handleSignOut}
        signingOut={signingOut}
      />
    );
  }

  return <AuthPage />;
}
