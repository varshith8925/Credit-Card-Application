import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, Lock } from 'lucide-react';
import { Button } from '@/components/common';
import { FormField, Input, PasswordInput } from '@/components/forms';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { getHomeRouteForRole } from '@/features/auth/authHelpers';
import { normalizeApiError } from '@/utils/errorParser';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const authenticatedUser = await login(values);
      showToast({
        variant: 'success',
        title: `Welcome back, ${authenticatedUser.fullName}`,
      });
      const defaultRoute = getHomeRouteForRole(authenticatedUser.role);
      const from = (location.state as { from?: string } | null)?.from;
      const isFromAdmin = from?.startsWith('/admin');
      const target =
        from &&
        ((authenticatedUser.role === 'ADMIN' && isFromAdmin) ||
          (authenticatedUser.role === 'CUSTOMER' && !isFromAdmin))
          ? from
          : defaultRoute;
      navigate(target, { replace: true });
    } catch (err) {
      const apiError = normalizeApiError(err);
      if (apiError.code === 'INVALID_CREDENTIALS' || apiError.status === 401) {
        setServerError('Email or password is incorrect.');
      } else {
        setServerError(apiError.message);
      }
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
          <Lock className="h-4 w-4" aria-hidden="true" />
          Secure Sign In
        </div>
        <h1 className="mt-2 font-display text-2xl font-semibold text-[#0F172A]">
          Sign in to Aurelia Bank
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Access your customer portal or administrator monitoring console.
        </p>

        {serverError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm text-[#B91C1C]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <FormField label="Email address" htmlFor="login-email" required error={errors.email?.message}>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              hasError={Boolean(errors.email)}
              {...register('email')}
            />
          </FormField>

          <FormField
            label="Password"
            htmlFor="login-password"
            required
            error={errors.password?.message}
          >
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              placeholder="Enter your password"
              hasError={Boolean(errors.password)}
              {...register('password')}
            />
          </FormField>

          <Button type="submit" fullWidth loading={isSubmitting} className="mt-2">
            Sign in
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          New to Aurelia Bank?{' '}
          <Link to="/register" className="font-medium text-[#1D4ED8] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
