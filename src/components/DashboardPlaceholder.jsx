import { CheckCircle2, Database, LogOut, Mail, Phone, Shield, User } from 'lucide-react';
import { ApexLogo } from './ApexLogo';

function getInitials(name) {
  if (!name) return 'AP';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function DashboardPlaceholder({ profile, user, onSignOut, signingOut }) {
  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Coaching Client';
  const roleLabel = (profile?.role || 'client').toUpperCase();
  const phone = profile?.phone || user?.user_metadata?.phone || 'Not provided';
  const email = profile?.email || user?.email || 'Not provided';

  return (
    <main className="min-h-[calc(100vh-2rem)] py-6 px-2 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-5">
        {/* Top user header bar matching Apex group-sessions style */}
        <header className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 rounded-2xl bg-[#0f1b35] border border-white/[0.08] shadow-lg">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 border border-white/[0.12] flex items-center justify-center text-sm font-bold text-white shrink-0">
              {getInitials(displayName)}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-bold text-base text-white">
                  {displayName}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                  {roleLabel}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Apex Badminton Academy · Personal Coaching
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            disabled={signingOut}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#18274b] hover:bg-rose-500/15 hover:text-rose-300 hover:border-rose-500/30 border border-white/[0.08] text-xs font-semibold text-slate-200 transition-colors cursor-pointer disabled:opacity-60"
          >
            <LogOut className="w-3.5 h-3.5" />
            {signingOut ? 'Logging out...' : 'Log out'}
          </button>
        </header>

        {/* Page title */}
        <div className="flex items-center gap-3.5 px-1">
          <ApexLogo />
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
              Personal Coaching
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              1-on-1 Coaching Portal · Connected to Supabase Postgres
            </p>
          </div>
        </div>

        {/* Connected status card */}
        <section className="rounded-2xl bg-[#0f1b35] border border-white/[0.08] shadow-lg p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              <Database className="w-4 h-4 text-blue-400" />
              Account &amp; Database Status
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Postgres Connected
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-[#090f1d] border border-white/[0.08] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <User className="w-3.5 h-3.5 text-blue-400" />
                Full Name
              </div>
              <p className="text-sm font-semibold text-white">{displayName}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#090f1d] border border-white/[0.08] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <Phone className="w-3.5 h-3.5 text-blue-400" />
                Phone Number
              </div>
              <p className="text-sm font-semibold text-white">{phone}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#090f1d] border border-white/[0.08] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <Mail className="w-3.5 h-3.5 text-blue-400" />
                Email ID
              </div>
              <p className="text-sm font-semibold text-white break-all">{email}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#090f1d] border border-white/[0.08] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <Shield className="w-3.5 h-3.5 text-blue-400" />
                Portal Role
              </div>
              <p className="text-sm font-semibold text-white">{roleLabel}</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/25 text-xs text-blue-200 leading-relaxed">
            Authentication and your <code className="font-mono text-blue-300">public.profiles</code> table on
            Supabase Postgres are active. Ready to add your personal coaching features
            (1-on-1 sessions, plans, attendance, and progress tracking) next!
          </div>
        </section>
      </div>
    </main>
  );
}
