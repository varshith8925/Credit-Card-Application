import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { authApi } from '@/api/authApi';
import { Button } from '@/components/common';
import { FormField, Input, PasswordInput } from '@/components/forms';
import { useToast } from '@/hooks/useToast';
import { normalizeApiError } from '@/utils/errorParser';
import { PASSWORD_POLICY_REGEX } from '@/utils/validators';

const registerSchema = z
  .object({
    fullName: z.string().trim().min(1, 'Full name is required.').max(120, 'Maximum 120 characters.'),
    email: z.string().trim().email('Enter a valid email address.').max(254),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .max(72, 'Password must be at most 72 characters.')
      .regex(
        PASSWORD_POLICY_REGEX,
        'Include upper-case, lower-case, numeric, and special characters.',
      ),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Password confirmation does not match.',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await authApi.register(values);
      showToast({
        variant: 'success',
        title: 'Account created',
        description: 'Please sign in with your registered email and password.',
      });
      navigate('/login', { replace: true });
    } catch (err) {
      const apiError = normalizeApiError(err);
      if (apiError.code === 'EMAIL_ALREADY_EXISTS') {
        setError('email', { message: apiError.message });
        return;
      }
      if (apiError.fieldErrors) {
        for (const [field, message] of Object.entries(apiError.fieldErrors)) {
          if (field in values) {
            setError(field as keyof RegisterFormValues, { message });
          }
        }
      }
      setServerError(apiError.message);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Customer Registration
        </div>
        <h1 className="mt-2 font-display text-2xl font-semibold text-[#0F172A]">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Register to complete your profile and apply for a digital credit card.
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
          <FormField
            label="Full name"
            htmlFor="fullName"
            required
            error={errors.fullName?.message}
          >
            <Input
              id="fullName"
              autoComplete="name"
              placeholder="Aarav Sharma"
              hasError={Boolean(errors.fullName)}
              {...register('fullName')}
            />
          </FormField>

          <FormField label="Email address" htmlFor="email" required error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="aarav@example.com"
              hasError={Boolean(errors.email)}
              {...register('email')}
            />
          </FormField>

          <FormField
            label="Password"
            htmlFor="password"
            required
            hint="8–72 characters with upper-case, lower-case, number, and symbol."
            error={errors.password?.message}
          >
            <PasswordInput
              id="password"
              autoComplete="new-password"
              placeholder="Create a strong password"
              hasError={Boolean(errors.password)}
              {...register('password')}
            />
          </FormField>

          <FormField
            label="Confirm password"
            htmlFor="confirmPassword"
            required
            error={errors.confirmPassword?.message}
          >
            <PasswordInput
              id="confirmPassword"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              hasError={Boolean(errors.confirmPassword)}
              {...register('confirmPassword')}
            />
          </FormField>

          <Button type="submit" fullWidth loading={isSubmitting} className="mt-2">
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[#1D4ED8] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
