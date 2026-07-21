import { supabase } from '@/api/supabase';
import { AppError } from '@/types/app-error';
import type { AdminProfile } from '@/types/domain';

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new AppError('SIGN_IN_FAILED', 'Incorrect email or password.');
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

export async function getMyProfile(userId: string): Promise<AdminProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, is_active')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw new AppError('PROFILE_LOAD_FAILED', error.message);
  if (!data) return null;
  return { id: data.id, fullName: data.full_name, role: data.role, isActive: data.is_active };
}
