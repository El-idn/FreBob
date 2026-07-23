import { getSupabase, isSupabaseAuthEnabled } from '@/src/lib/supabase';

export { isSupabaseAuthEnabled };

export type AuthSessionInfo = {
  accessToken: string;
  userId: string;
  email: string;
  name: string;
};

function displayNameFromUser(user: {
  email?: string | null;
  user_metadata?: Record<string, unknown>;
}): string {
  const meta = user.user_metadata ?? {};
  const name = typeof meta.name === 'string' ? meta.name.trim() : '';
  if (name) return name;
  const email = user.email ?? '';
  return email.split('@')[0] || 'FreBob user';
}

export async function getAccessToken(): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function getSessionInfo(): Promise<AuthSessionInfo | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  const session = data.session;
  if (!session?.user) return null;
  return {
    accessToken: session.access_token,
    userId: session.user.id,
    email: session.user.email ?? '',
    name: displayNameFromUser(session.user),
  };
}

export async function signUpWithEmail(input: {
  email: string;
  password: string;
  name: string;
}): Promise<AuthSessionInfo> {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase auth is not configured');

  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      data: { name: input.name.trim() },
    },
  });
  if (error) throw new Error(error.message);

  // Email confirmation may be required — session can be null
  if (!data.session?.user) {
    throw new Error(
      'Check your email to confirm your account, then sign in.',
    );
  }

  return {
    accessToken: data.session.access_token,
    userId: data.session.user.id,
    email: data.session.user.email ?? input.email,
    name: displayNameFromUser(data.session.user),
  };
}

export async function signInWithEmail(input: {
  email: string;
  password: string;
}): Promise<AuthSessionInfo> {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase auth is not configured');

  const { data, error } = await supabase.auth.signInWithPassword({
    email: input.email.trim(),
    password: input.password,
  });
  if (error) throw new Error(error.message);
  if (!data.session?.user) throw new Error('Sign-in failed — no session');

  return {
    accessToken: data.session.access_token,
    userId: data.session.user.id,
    email: data.session.user.email ?? input.email,
    name: displayNameFromUser(data.session.user),
  };
}

export async function signOutRemote(): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  await supabase.auth.signOut();
}
