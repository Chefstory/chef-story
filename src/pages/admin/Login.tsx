import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { loginSchema, type LoginFormValues } from '@/schemas/login.schema';
import { AppError } from '@/types/app-error';
import { ROUTES } from '@/constants';

export function Login() {
  const { signIn, session, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  // Already signed in as admin → go straight to the board.
  useEffect(() => {
    if (!loading && session && isAdmin) navigate(ROUTES.admin, { replace: true });
  }, [loading, session, isAdmin, navigate]);

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    try {
      await signIn(values.email, values.password);
      navigate(ROUTES.admin, { replace: true });
    } catch (error) {
      toast.error(error instanceof AppError ? error.message : 'Could not sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-6">
      <div className="mb-8 text-center">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">Admin</p>
        <h1 className="font-display text-2xl font-extrabold text-ink">Chef Story Café</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-semibold text-ink">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            {...register('email')}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/20"
            placeholder="you@chefstory.cafe"
          />
          {errors.email && <p className="mt-1 text-xs text-nonveg">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-semibold text-ink">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            {...register('password')}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/20"
            placeholder="••••••••"
          />
          {errors.password && <p className="mt-1 text-xs text-nonveg">{errors.password.message}</p>}
        </div>

        <Button type="submit" fullWidth size="lg" loading={submitting}>
          Sign in
        </Button>
      </form>
    </div>
  );
}
