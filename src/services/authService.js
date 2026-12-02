import { supabase } from '../lib/supabase';

export async function signInWithEmail({ identifier, password }) {
  const email = identifier.trim();
  if (!email || !email.includes('@')) {
    throw new Error('Please enter a valid Email ID.');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    user: data.user,
    session: data.session,
    message: 'Signed in successfully.',
  };
}

export async function signUpWithEmail({ name, phone, email, password }) {
  const trimmedName = name.trim();
  const trimmedPhone = phone.trim();
  const trimmedEmail = email.trim();

  if (!trimmedName) {
    throw new Error('Please enter your full name.');
  }
  if (!trimmedPhone) {
    throw new Error('Please enter a valid phone number.');
  }
  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const { data, error } = await supabase.auth.signUp({
    email: trimmedEmail,
    password,
    options: {
      data: {
        full_name: trimmedName,
        phone: trimmedPhone,
      },
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  if (data.user && !data.session) {
    return {
      user: data.user,
      session: null,
      message:
        'Account created! Please check your email inbox to confirm your address before signing in.',
    };
  }

  return {
    user: data.user,
    session: data.session,
    message: 'Account created and signed in!',
  };
}

export async function signInWithGoogle() {
  const redirectTo = `${window.location.origin}${window.location.pathname}`;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo },
  });

  if (error) {
    if (error.message.toLowerCase().includes('provider')) {
      throw new Error(
        'Google sign-in is not enabled in Supabase Auth yet. Please sign in with Email or enable the Google provider in Supabase.',
      );
    }
    throw new Error(error.message);
  }

  return { message: 'Redirecting to Google...' };
}

export async function requestPasswordReset({ email }) {
  const trimmedEmail = email.trim();
  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    throw new Error('Please enter a valid email address for password reset.');
  }

  const redirectTo = `${window.location.origin}${window.location.pathname}#/reset-password`;
  const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
    redirectTo,
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    message: `Password reset link sent to ${trimmedEmail}. Please check your inbox.`,
  };
}

export async function updatePassword({ password }) {
  if (!password || password.length < 6) {
    throw new Error('New password must be at least 6 characters.');
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    throw new Error(error.message);
  }

  return { message: 'Password updated successfully!' };
}

export async function fetchUserProfile(user) {
  if (!user) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, phone, email, role, created_at')
    .eq('id', user.id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (data) return data;

  return {
    id: user.id,
    full_name: user.user_metadata?.full_name || user.user_metadata?.name || 'Client',
    phone: user.user_metadata?.phone || '',
    email: user.email || '',
    role: 'client',
  };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(error.message);
  }
}
