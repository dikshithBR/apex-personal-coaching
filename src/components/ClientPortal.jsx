import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  Layers,
  LogOut,
  MapPin,
  RefreshCw,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { ApexLogo } from './ApexLogo';
import { fetchClientPortalData } from '../services/coachingService';

function getInitials(name) {
  if (!name) return 'AP';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDateLabel(isoDate) {
  if (!isoDate) return '—';
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getRelativeDayTag(isoDate) {
  if (!isoDate) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [year, month, day] = isoDate.split('-').map(Number);
  const target = new Date(year, month - 1, day);
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'TODAY';
  if (diffDays === 1) return 'TOMORROW';
  return null;
}

function formatTime12h(timeStr) {
  if (!timeStr) return '';
  const [hourStr, minuteStr] = timeStr.split(':');
  let hour = Number(hourStr);
  const period = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${hour}:${minuteStr} ${period}`;
}

function getPlanStatusBadge(status) {
  switch (status) {
    case 'active':
      return 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300';
    case 'completed':
      return 'bg-blue-500/15 border-blue-500/30 text-blue-300';
    case 'paused':
      return 'bg-amber-500/15 border-amber-500/30 text-amber-300';
    default:
      return 'bg-slate-500/15 border-slate-500/30 text-slate-300';
  }
}

function SessionStatusBadge({ status }) {
  if (status === 'attended') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Attended
      </span>
    );
  }
  if (status === 'no_show') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/15 border border-rose-500/30 text-rose-300 shrink-0">
        <XCircle className="w-3.5 h-3.5" />
        No-show
      </span>
    );
  }
  if (status === 'cancelled') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-500/15 border border-slate-500/30 text-slate-300 shrink-0">
        Cancelled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-500/15 border border-blue-500/30 text-blue-300 shrink-0">
      <Clock className="w-3.5 h-3.5" />
      Scheduled
    </span>
  );
}

export function ClientPortal({ profile, user, onSignOut, signingOut }) {
  const [portalData, setPortalData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [sessionTab, setSessionTab] = useState('upcoming');

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Coaching Client';
  const roleLabel = (profile?.role || 'client').toUpperCase();

  const loadData = useCallback(
    async (isRefresh = false) => {
      if (!user?.id) return;
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const data = await fetchClientPortalData(user.id);
        setPortalData(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load your coaching plan right now.',
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user?.id],
  );

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const activePlan = portalData?.activePlan || null;
  const stats = portalData?.stats || {
    totalSessions: 0,
    attendedCount: 0,
    remainingSessions: 0,
    noShowCount: 0,
    scheduledCount: 0,
  };
  const upcomingSessions = portalData?.upcomingSessions || [];
  const pastSessions = portalData?.pastSessions || [];
  const allSessions = portalData?.sessions || [];

  const visibleSessions =
    sessionTab === 'upcoming'
      ? upcomingSessions
      : sessionTab === 'past'
        ? pastSessions
        : [...upcomingSessions, ...pastSessions];

  const completionPct =
    stats.totalSessions > 0
      ? Math.min(100, Math.round((stats.attendedCount / stats.totalSessions) * 100))
      : 0;

  return (
    <main className="min-h-[calc(100vh-2rem)] py-5 px-1 sm:px-2 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-5">
        {/* Sticky user header matching Apex group sessions */}
        <header className="sticky top-2 z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 rounded-2xl bg-[#0f1b35]/85 backdrop-blur-md border border-white/[0.08] shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 border border-white/[0.12] flex items-center justify-center text-sm font-bold text-white shrink-0">
              {getInitials(displayName)}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-bold text-sm sm:text-base text-white">
                  {displayName}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                  {roleLabel}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Apex Badminton Academy · Personal Coaching
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={refreshing || loading}
              aria-label="Refresh coaching data"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#18274b] hover:bg-[#1f3362] border border-white/[0.08] text-xs font-semibold text-slate-200 transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#18274b] hover:bg-rose-500/15 hover:text-rose-300 hover:border-rose-500/30 border border-white/[0.08] text-xs font-semibold text-slate-200 transition-colors cursor-pointer disabled:opacity-60"
            >
              <LogOut className="w-3.5 h-3.5" />
              {signingOut ? 'Logging out...' : 'Log out'}
            </button>
          </div>
        </header>

        {/* Portal title */}
        <div className="flex items-center gap-3.5 px-1">
          <ApexLogo />
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
              Personal Coaching
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              View your coaching package, session credits, and 1-on-1 attendance.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Section 1: Coaching Plan & Session Credits */}
        <section className="rounded-2xl bg-[#0f1b35] border border-white/[0.08] shadow-lg p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              <Sparkles className="w-4 h-4 text-blue-400" />
              My Coaching Plan
            </div>
            {!loading &&
              (activePlan ? (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border uppercase ${getPlanStatusBadge(activePlan.status)}`}
                >
                  {activePlan.status}
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-300">
                  WAITING FOR ADMIN
                </span>
              ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="h-20 rounded-xl bg-[#090f1d] border border-white/[0.08] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <>
              {activePlan ? (
                <div className="p-4 rounded-xl bg-[#090f1d] border border-white/[0.08] space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h2 className="font-display text-base font-bold text-white">
                      {activePlan.plan_name}
                    </h2>
                    <span className="text-xs font-medium text-blue-300">
                      Coach: {activePlan.coach_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 flex-wrap text-xs text-slate-400">
                    <span>Started {formatDateLabel(activePlan.start_date)}</span>
                    {activePlan.valid_until && (
                      <span>
                        · Valid until {formatDateLabel(activePlan.valid_until)}
                      </span>
                    )}
                  </div>
                  {activePlan.notes && (
                    <p className="text-xs text-slate-300 pt-1 border-t border-white/[0.06]">
                      {activePlan.notes}
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/25">
                  <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-white">
                        Plan Status: Pending Assignment
                      </p>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 border border-amber-500/30 text-amber-300">
                        WAITING FOR ADMIN
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Your personal coaching plan is yet to be assigned. Once the admin
                      assigns your package and hosts your 1-on-1 sessions, your session
                      credits and schedule will appear here.
                    </p>
                  </div>
                </div>
              )}

              {/* Total / Attended / Remaining stat tiles */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#090f1d] border border-white/[0.08] space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <Layers className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                    <span>Total Sessions</span>
                  </div>
                  <p className="font-mono text-xl sm:text-2xl font-bold text-white">
                    {stats.totalSessions}
                  </p>
                </div>

                <div className="p-3.5 sm:p-4 rounded-xl bg-[#090f1d] border border-white/[0.08] space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Attended</span>
                  </div>
                  <p className="font-mono text-xl sm:text-2xl font-bold text-emerald-300">
                    {stats.attendedCount}
                  </p>
                </div>

                <div className="p-3.5 sm:p-4 rounded-xl bg-[#090f1d] border border-white/[0.08] space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <CalendarClock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>Remaining</span>
                  </div>
                  <p className="font-mono text-xl sm:text-2xl font-bold text-blue-300">
                    {stats.remainingSessions}
                  </p>
                </div>
              </div>

              {stats.totalSessions > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      {stats.attendedCount} of {stats.totalSessions} sessions attended
                    </span>
                    <div className="flex items-center gap-2">
                      {stats.noShowCount > 0 && (
                        <span className="text-rose-300 font-medium">
                          {stats.noShowCount} no-show
                        </span>
                      )}
                      <span className="font-mono font-semibold text-blue-300">
                        {completionPct}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#18274b] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-300"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* Section 2: 1-on-1 Sessions & Attendance */}
        <section className="rounded-2xl bg-[#0f1b35] border border-white/[0.08] shadow-lg p-5 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              <Calendar className="w-4 h-4 text-blue-400" />
              1-on-1 Sessions
            </div>
            <span className="text-xs text-slate-400">
              {allSessions.length}{' '}
              {allSessions.length === 1 ? 'session' : 'sessions'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              {
                id: 'upcoming',
                label: `Upcoming (${upcomingSessions.length})`,
              },
              {
                id: 'past',
                label: `Past (${pastSessions.length})`,
              },
              {
                id: 'all',
                label: `All (${allSessions.length})`,
              },
            ].map((tab) => {
              const active = sessionTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSessionTab(tab.id)}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-500/40 shadow-md shadow-blue-600/30'
                      : 'bg-[#18274b] hover:bg-[#1f3362] text-slate-300 border-white/[0.08]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="space-y-2.5">
              {[0, 1].map((idx) => (
                <div
                  key={idx}
                  className="h-20 rounded-xl bg-[#090f1d] border border-white/[0.08] animate-pulse"
                />
              ))}
            </div>
          ) : visibleSessions.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#090f1d] border border-white/[0.08] text-center space-y-1.5">
              <p className="text-sm font-semibold text-slate-200">
                {sessionTab === 'upcoming'
                  ? 'No upcoming sessions scheduled'
                  : sessionTab === 'past'
                    ? 'No past session history yet'
                    : 'No sessions assigned yet'}
              </p>
              <p className="text-xs text-slate-400">
                Sessions hosted and assigned by your admin will appear here with
                attendance updates.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleSessions.map((session) => {
                const dayTag = getRelativeDayTag(session.session_date);
                return (
                  <article
                    key={session.id}
                    className="p-4 rounded-xl bg-[#090f1d] border border-white/[0.08] hover:border-blue-500/40 transition-colors space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-sm font-bold text-white">
                            {formatTime12h(session.start_time)} –{' '}
                            {formatTime12h(session.end_time)}
                          </span>
                          {dayTag && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/15 border border-blue-500/30 text-blue-300">
                              {dayTag}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-300">
                          {formatDateLabel(session.session_date)}
                        </p>
                      </div>

                      <SessionStatusBadge status={session.status} />
                    </div>

                    <div className="flex items-center gap-3 flex-wrap text-xs text-slate-400 pt-2 border-t border-white/[0.06]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-blue-400" />
                        {session.court}
                      </span>
                      <span>· Coach: {session.coach_name}</span>
                      {session.focus_topic && (
                        <span className="text-slate-300">
                          · Focus: {session.focus_topic}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
    }
