/**
 * Authentication service boundary for Apex Personal Coaching.
 * Currently runs in UI preview mode until connected to the free-tier Postgres database.
 */

export async function signInWithEmail({ identifier, password }) {
  if (!identifier.trim()) {
    throw new Error('Please enter your Email ID or Client ID.');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  return {
    previewMode: true,
    message:
      'Login UI is ready! Connect your free-tier Postgres database (next step) to enable live sign-in.',
  };
}

export async function signUpWithEmail({ name, phone, email, password }) {
  if (!name.trim()) {
    throw new Error('Please enter your full name.');
  }
  if (!phone.trim()) {
    throw new Error('Please enter a valid phone number.');
  }
  if (!email.trim() || !email.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  return {
    previewMode: true,
    message:
      'Account registration UI is ready! Connect your free-tier Postgres database (next step) to save new coaching clients.',
  };
}

export async function signInWithGoogle() {
  return {
    previewMode: true,
    message:
      'Google OAuth button is ready! It will activate once connected to your free-tier database auth provider.',
  };
}

export async function requestPasswordReset({ email }) {
  if (!email.trim() || !email.includes('@')) {
    throw new Error('Please enter a valid email address for password reset.');
  }

  return {
    previewMode: true,
    message:
      'Password reset UI is ready! Connect your free-tier database auth provider to send reset links.',
  };
}
