import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, CheckCircle2, Shield } from 'lucide-react';
import { customerApi } from '@/api/customerApi';
import { Badge, Button, ErrorState, LoadingState, PageHeader } from '@/components/common';
import { FormField, Input, Select } from '@/components/forms';
import { useToast } from '@/hooks/useToast';
import type { ProfileResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import { PAN_REGEX, PHONE_REGEX } from '@/utils/validators';

const profileSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(PHONE_REGEX, 'Phone must contain 7 to 15 digits (optional leading +).'),
  employerName: z.string().trim().min(1, 'Employer name is required.').max(120),
  employmentType: z.enum(['SALARIED', 'SELF_EMPLOYED', 'UNEMPLOYED']),
  annualSalary: z.coerce
    .number({ invalid_type_error: 'Enter a valid annual salary.' })
    .min(0.01, 'Annual salary must be greater than zero.'),
  salaryCurrency: z.literal('USD'),
  existingCardCount: z.coerce
    .number({ invalid_type_error: 'Enter a valid card count.' })
    .int('Must be a whole number.')
    .min(0, 'Existing card count cannot be negative.'),
  docType: z.literal('PAN'),
  docNumber: z
    .string()
    .trim()
    .transform((val) => val.toUpperCase())
    .refine((val) => PAN_REGEX.test(val), 'PAN must match format AAAAA9999A (e.g. ABCDE1234F).'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function ProfilePage() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      phone: '',
      employerName: '',
      employmentType: 'SALARIED',
      annualSalary: 60000,
      salaryCurrency: 'USD',
      existingCardCount: 0,
      docType: 'PAN',
      docNumber: '',
    },
  });

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const existing = await customerApi.getProfile();
      setProfile(existing);
      reset({
        phone: existing.phone,
        employerName: existing.employerName,
        employmentType: existing.employmentType,
        annualSalary: existing.annualSalary,
        salaryCurrency: 'USD',
        existingCardCount: existing.existingCardCount,
        docType: 'PAN',
        docNumber: '',
      });
    } catch (err) {
      const apiError = normalizeApiError(err);
      if (apiError.code === 'CUSTOMER_PROFILE_NOT_FOUND' || apiError.status === 404) {
        setProfile(null);
      } else {
        setLoadError(apiError.message);
      }
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const onSubmit = async (values: ProfileFormValues) => {
    setSubmitError(null);
    try {
      const saved = profile
        ? await customerApi.updateProfile(values)
        : await customerApi.createProfile(values);
      setProfile(saved);
      reset({
        ...values,
        docNumber: '',
      });
      showToast({
        variant: 'success',
        title: profile ? 'Profile updated' : 'Profile created',
        description: 'Your customer details have been saved.',
      });
    } catch (err) {
      const apiError = normalizeApiError(err);
      if (apiError.fieldErrors) {
        for (const [field, message] of Object.entries(apiError.fieldErrors)) {
          if (field in values) {
            setError(field as keyof ProfileFormValues, { message });
          }
        }
      }
      setSubmitError(apiError.message);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Customer Portal" title="Customer Profile" />
        <LoadingState variant="skeleton" rows={5} />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Customer Portal" title="Customer Profile" />
        <ErrorState message={loadError} onRetry={loadProfile} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer Portal"
        title="Customer Profile"
        description="Maintain your personal, employment, and identity details used for credit card applications."
        actions={
          profile ? (
            <Badge variant="success" dot>
              Profile Completed
            </Badge>
          ) : (
            <Badge variant="warning" dot>
              Setup Required
            </Badge>
          )
        }
      />

      {profile && (
        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 shadow-2xs">
          <div className="grid gap-4 sm:grid-cols-3 text-sm">
            <div>
              <p className="text-xs text-[#64748B]">Account Holder</p>
              <p className="mt-0.5 font-medium text-[#0F172A]">{profile.fullName}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Email Address</p>
              <p className="mt-0.5 font-medium text-[#0F172A]">{profile.email}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Saved Document ({profile.docType})</p>
              <p className="mt-0.5 font-mono font-medium text-[#0F172A]">
                {profile.docNumberMasked}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs">
        {submitError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-sm text-[#B91C1C]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Phone number"
              htmlFor="phone"
              required
              hint="7 to 15 digits, optional leading +."
              error={errors.phone?.message}
            >
              <Input
                id="phone"
                placeholder="9876543210"
                hasError={Boolean(errors.phone)}
                {...register('phone')}
              />
            </FormField>

            <FormField
              label="Employer name"
              htmlFor="employerName"
              required
              error={errors.employerName?.message}
            >
              <Input
                id="employerName"
                placeholder="TechCorp"
                hasError={Boolean(errors.employerName)}
                {...register('employerName')}
              />
            </FormField>

            <FormField
              label="Employment type"
              htmlFor="employmentType"
              required
              error={errors.employmentType?.message}
            >
              <Select
                id="employmentType"
                hasError={Boolean(errors.employmentType)}
                options={[
                  { value: 'SALARIED', label: 'Salaried' },
                  { value: 'SELF_EMPLOYED', label: 'Self Employed' },
                  { value: 'UNEMPLOYED', label: 'Unemployed' },
                ]}
                {...register('employmentType')}
              />
            </FormField>

            <FormField
              label="Annual salary (USD)"
              htmlFor="annualSalary"
              required
              hint="Thresholds are evaluated strictly in USD."
              error={errors.annualSalary?.message}
            >
              <Input
                id="annualSalary"
                type="number"
                step="0.01"
                min="0.01"
                hasError={Boolean(errors.annualSalary)}
                {...register('annualSalary')}
              />
            </FormField>

            <FormField
              label="Salary currency"
              htmlFor="salaryCurrency"
              required
              error={errors.salaryCurrency?.message}
            >
              <Input id="salaryCurrency" value="USD" readOnly className="bg-[#F0F2F5]" />
            </FormField>

            <FormField
              label="Existing credit cards"
              htmlFor="existingCardCount"
              required
              error={errors.existingCardCount?.message}
            >
              <Input
                id="existingCardCount"
                type="number"
                min="0"
                step="1"
                hasError={Boolean(errors.existingCardCount)}
                {...register('existingCardCount')}
              />
            </FormField>

            <FormField
              label="Identity document type"
              htmlFor="docType"
              required
              error={errors.docType?.message}
            >
              <Select
                id="docType"
                options={[{ value: 'PAN', label: 'PAN (Simulated Verification)' }]}
                {...register('docType')}
              />
            </FormField>

            <FormField
              label="PAN number"
              htmlFor="docNumber"
              required
              hint={
                profile
                  ? `Enter your PAN (currently saved: ${profile.docNumberMasked}). Cannot be changed after an application is submitted.`
                  : 'Format: 5 uppercase letters, 4 digits, 1 uppercase letter (e.g. ABCDE1234F).'
              }
              error={errors.docNumber?.message}
            >
              <Input
                id="docNumber"
                placeholder="ABCDE1234F"
                className="uppercase font-mono"
                hasError={Boolean(errors.docNumber)}
                {...register('docNumber')}
              />
            </FormField>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#E4E7EC] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
              <Shield className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
              Identity verification is simulated for this demonstration platform.
            </p>
            <Button
              type="submit"
              loading={isSubmitting}
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
            >
              {profile ? 'Save Profile Changes' : 'Create Profile'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
