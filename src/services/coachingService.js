import { supabase } from '../lib/supabase';

/**
 * Fetches the logged-in client's coaching plans and 1-on-1 sessions,
 * and computes Total, Attended, and Remaining session counts.
 */
export async function fetchClientPortalData(clientId) {
  if (!clientId) {
    throw new Error('Missing client account ID.');
  }

  const [plansResult, sessionsResult] = await Promise.all([
    supabase
      .from('coaching_plans')
      .select(
        'id, client_id, plan_name, coach_name, total_sessions, status, start_date, valid_until, notes, created_at',
      )
      .eq('client_id', clientId)
      .order('created_at', { ascending: false }),
    supabase
      .from('coaching_sessions')
      .select(
        'id, plan_id, client_id, session_date, start_time, end_time, court, coach_name, status, focus_topic, created_at',
      )
      .eq('client_id', clientId)
      .order('session_date', { ascending: true })
      .order('start_time', { ascending: true }),
  ]);

  if (plansResult.error) {
    throw new Error(plansResult.error.message);
  }
  if (sessionsResult.error) {
    throw new Error(sessionsResult.error.message);
  }

  const plans = plansResult.data || [];
  const sessions = sessionsResult.data || [];

  const activePlan =
    plans.find((plan) => plan.status === 'active') || plans[0] || null;

  const planSessions = activePlan
    ? sessions.filter((s) => !s.plan_id || s.plan_id === activePlan.id)
    : sessions;

  const totalSessions = activePlan ? activePlan.total_sessions : 0;
  const attendedCount = planSessions.filter(
    (s) => s.status === 'attended',
  ).length;
  const noShowCount = planSessions.filter(
    (s) => s.status === 'no_show',
  ).length;
  const scheduledCount = planSessions.filter(
    (s) => s.status === 'scheduled',
  ).length;
  const remainingSessions = Math.max(0, totalSessions - attendedCount);

  const upcomingSessions = sessions.filter((s) => s.status === 'scheduled');
  const pastSessions = sessions
    .filter((s) => s.status !== 'scheduled')
    .sort((a, b) => {
      const dateCmp = b.session_date.localeCompare(a.session_date);
      if (dateCmp !== 0) return dateCmp;
      return b.start_time.localeCompare(a.start_time);
    });

  return {
    activePlan,
    plans,
    sessions,
    upcomingSessions,
    pastSessions,
    stats: {
      totalSessions,
      attendedCount,
      remainingSessions,
      noShowCount,
      scheduledCount,
    },
  };
}
