import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  Phone,
  User,
  UserPlus,
} from 'lucide-react';
import { ApexLogo } from './ApexLogo';
import {
  requestPasswordReset,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
  updatePassword,
} from '../services/authService';

function getModeFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'signup') return 'signup';
  if (hash === 'forgot-password') return 'forgot';
  if (hash === 'reset-password') return 'reset';
  return 'login';
}

function setHashForMode(mode) {
  const target =
    mode === 'signup'
      ? '#/signup'
      : mode === 'forgot'
        ? '#/forgot-password'
        : mode === 'reset'
          ? '#/reset-password'
          : '#/login';
  if (window.location.hash !== target) {
    window.location.hash = target;
  }
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.54-5.17 3.54-8.97Z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96h-3.98v3.14C3.515 21.3 7.565 24 12.255 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.535 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.7 6.62l3.98 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function InputField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  icon: Icon,
  autoComplete,
  required = true,
  rightHeader,
  rightControl,
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-semibold text-slate-200">
          {label}
        </label>
        {rightHeader}
      </div>
      <div className="relative flex items-center">
        <Icon className="w-4 h-4 text-slate-500 absolute left-3.5 pointer-events-none" />
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#090f1d] border border-white/[0.08] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-colors"
        />
        {rightControl}
      </div>
    </div>
  );
}

export function AuthPage({ initialMode }) {
  const [mode, setMode] = useState(() => initialMode || getModeFromHash());
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [signupName, setSignupName] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    if (initialMode) {
      setMode(initialMode);
      return;
    }
    if (!window.location.hash || window.location.hash === '#/dashboard') {
      setHashForMode('login');
    }
    const onHashChange = () => {
      setMode(getModeFromHash());
      setFeedback(null);
      setShowPassword(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [initialMode]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setHashForMode(nextMode);
    setFeedback(null);
    setShowPassword(false);
  };

  const runAuthAction = async (action) => {
    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await action();
      if (result?.message) {
        setFeedback({ type: 'success', text: result.message });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Something went wrong.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    runAuthAction(() =>
      signInWithEmail({ identifier: loginIdentifier, password: loginPassword }),
    );
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    runAuthAction(() =>
      signUpWithEmail({
        name: signupName,
        phone: signupPhone,
        email: signupEmail,
        password: signupPassword,
      }),
    );
  };

  const handleResetSubmit = (e) => {
    e.preventDefault();
    runAuthAction(() => requestPasswordReset({ email: resetEmail }));
  };

  const handleNewPasswordSubmit = (e) => {
    e.preventDefault();
    runAuthAction(async () => {
      const res = await updatePassword({ password: newPassword });
      switchMode('login');
      return res;
    });
  };

  const handleGoogleClick = () => {
    runAuthAction(() => signInWithGoogle());
  };

  const passwordToggle = (
    <button
      type="button"
      onClick={() => setShowPassword((prev) => !prev)}
      aria-label={showPassword ? 'Hide password' : 'Show password'}
      className="absolute right-3 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer p-1"
    >
      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
    </button>
  );

  const isAuthTabs = mode === 'login' || mode === 'signup';

  return (
    <main className="min-h-[calc(100vh-2rem)] flex flex-col items-center justify-center py-8 px-2">
      <div className="w-full max-w-[440px] flex flex-col items-center">
        <ApexLogo />

        <h1 className="font-display text-2xl sm:text-[26px] font-bold text-white tracking-tight text-center mt-4">
          Personal Coaching Portal
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 text-center mt-1">
          Apex Badminton Academy · 1-on-1 Coaching &amp; Progress
        </p>

        <section className="w-full mt-7 rounded-2xl bg-[#0f1b35] border border-white/[0.08] shadow-lg overflow-hidden">
          {isAuthTabs ? (
            <div className="grid grid-cols-2 border-b border-white/[0.06]">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition-colors cursor-pointer border-b-2 ${
                  mode === 'login'
                    ? 'text-blue-400 border-blue-500 bg-white/[0.02]'
                    : 'text-slate-400 hover:text-slate-200 border-transparent'
                }`}
              >
                <LogIn className="w-4 h-4" />
                Log In
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition-colors cursor-pointer border-b-2 ${
                  mode === 'signup'
                    ? 'text-blue-400 border-blue-500 bg-white/[0.02]'
                    : 'text-slate-400 hover:text-slate-200 border-transparent'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                Create New Account
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between px-6 py-3.5 border-b border-white/[0.06]">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Log In
              </button>
              <span className="text-xs font-medium text-slate-400">
                {mode === 'reset' ? 'Set New Password' : 'Reset Password'}
              </span>
            </div>
          )}

          <div className="p-6 space-y-5">
            {feedback && (
              <div
                role="status"
                className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs leading-relaxed ${
                  feedback.type === 'error'
                    ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                    : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
                }`}
              >
                {feedback.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {isAuthTabs && (
              <>
                <button
                  type="button"
                  onClick={handleGoogleClick}
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#18274b] hover:bg-[#1f3362] border border-white/[0.08] text-sm font-semibold text-slate-100 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <GoogleIcon />
                  Sign in with Google
                </button>

                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-white/[0.06]" />
                  <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    OR WITH EMAIL
                  </span>
                  <div className="h-px flex-1 bg-white/[0.06]" />
                </div>
              </>
            )}

            {mode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <InputField
                  id="login-identifier"
                  label="Email ID"
                  type="email"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder="name@example.com"
                  icon={Mail}
                  autoComplete="email"
                />

                <InputField
                  id="login-password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  icon={Lock}
                  autoComplete="current-password"
                  rightHeader={
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  }
                  rightControl={passwordToggle}
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-semibold border border-blue-500/40 shadow-md shadow-blue-600/30 transition-all cursor-pointer disabled:opacity-60"
                >
                  <LogIn className="w-4 h-4" />
                  {submitting ? 'Signing In...' : 'Sign In with Email'}
                </button>

                <div className="pt-4 border-t border-white/[0.06] text-center text-xs text-slate-400">
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="font-semibold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
                  >
                    Create a new account
                  </button>
                </div>
              </form>
            )}

            {mode === 'signup' && (
              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <InputField
                  id="signup-name"
                  label="Name"
                  type="text"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  placeholder="e.g. John Doe"
                  icon={User}
                  autoComplete="name"
                />

                <InputField
                  id="signup-phone"
                  label="Phone Number"
                  type="tel"
                  value={signupPhone}
                  onChange={(e) => setSignupPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  icon={Phone}
                  autoComplete="tel"
                />

                <InputField
                  id="signup-email"
                  label="Email ID"
                  type="email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="name@example.com"
                  icon={Mail}
                  autoComplete="email"
                />

                <div className="space-y-1.5">
                  <InputField
                    id="signup-password"
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="••••••••"
                    icon={Lock}
                    autoComplete="new-password"
                    rightControl={passwordToggle}
                  />
                  <p className="text-[11px] text-slate-400">
                    Must be at least 6 characters.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-semibold border border-blue-500/40 shadow-md shadow-blue-600/30 transition-all cursor-pointer disabled:opacity-60"
                >
                  <UserPlus className="w-4 h-4" />
                  {submitting ? 'Creating Account...' : 'Create Coaching Account'}
                </button>

                <div className="pt-4 border-t border-white/[0.06] text-center text-xs text-slate-400">
                  Already registered?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
                  >
                    Log in with credentials
                  </button>
                </div>
              </form>
            )}

            {mode === 'forgot' && (
              <form onSubmit={handleResetSubmit} className="space-y-4">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Enter the email address registered with your coaching profile and
                  we&apos;ll send you a password reset link.
                </p>

                <InputField
                  id="reset-email"
                  label="Email ID"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="name@example.com"
                  icon={Mail}
                  autoComplete="email"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-semibold border border-blue-500/40 shadow-md shadow-blue-600/30 transition-all cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Sending Link...' : 'Send Reset Link'}
                </button>
              </form>
            )}

            {mode === 'reset' && (
              <form onSubmit={handleNewPasswordSubmit} className="space-y-4">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Enter a new password for your Apex Personal Coaching account.
                </p>

                <InputField
                  id="new-password"
                  label="New Password"
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  icon={Lock}
                  autoComplete="new-password"
                  rightControl={passwordToggle}
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-semibold border border-blue-500/40 shadow-md shadow-blue-600/30 transition-all cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
