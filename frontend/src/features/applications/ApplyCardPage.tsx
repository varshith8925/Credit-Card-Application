import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { applicationApi } from '@/api/applicationApi';
import { customerApi } from '@/api/customerApi';
import { Button, EmptyState, ErrorState, LoadingState, PageHeader } from '@/components/common';
import { Checkbox, FormField, Input, Select } from '@/components/forms';
import { useToast } from '@/hooks/useToast';
import type { ProfileResponse } from '@/types/api';
import { cn } from '@/utils/cn';
import { normalizeApiError } from '@/utils/errorParser';
import { formatUsd } from '@/utils/formatters';
import { PAN_REGEX } from '@/utils/validators';

const applicationSchema = z.object({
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
    .refine((val) => PAN_REGEX.test(val), 'PAN must match format AAAAA9999A.'),
  consentAccepted: z.boolean().refine((val) => val, {
    message: 'Please confirm that your submitted details are accurate.',
  }),
});

type ApplicationFormValues = z.infer<typeof applicationSchema>;

const WIZARD_STEPS = [
  { number: 1, title: 'Personal Details' },
  { number: 2, title: 'Employment & Income' },
  { number: 3, title: 'Identity & Review' },
];

export function ApplyCardPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [profileMissing, setProfileMissing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      employerName: '',
      employmentType: 'SALARIED',
      annualSalary: 60000,
      salaryCurrency: 'USD',
      existingCardCount: 0,
      docType: 'PAN',
      docNumber: '',
      consentAccepted: false,
    },
  });

  const watchedValues = watch();

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setProfileMissing(false);
    try {
      const existing = await customerApi.getProfile();
      setProfile(existing);
      reset({
        employerName: existing.employerName,
        employmentType: existing.employmentType,
        annualSalary: existing.annualSalary,
        salaryCurrency: 'USD',
        existingCardCount: existing.existingCardCount,
        docType: 'PAN',
        docNumber: '',
        consentAccepted: false,
      });
    } catch (err) {
      const apiError = normalizeApiError(err);
      if (apiError.code === 'CUSTOMER_PROFILE_NOT_FOUND' || apiError.status === 404) {
        setProfileMissing(true);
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

  const handleNext = async () => {
    if (step === 1) {
      setStep(2);
      return;
    }
    if (step === 2) {
      const valid = await trigger([
        'employerName',
        'employmentType',
        'annualSalary',
        'salaryCurrency',
        'existingCardCount',
      ]);
      if (valid) {
        setStep(3);
      }
    }
  };

  const onSubmit = async (values: ApplicationFormValues) => {
    setSubmitError(null);
    try {
      const response = await applicationApi.submit({
        employerName: values.employerName,
        employmentType: values.employmentType,
        annualSalary: values.annualSalary,
        salaryCurrency: values.salaryCurrency,
        existingCardCount: values.existingCardCount,
        docType: values.docType,
        docNumber: values.docNumber,
      });
      showToast({
        variant: response.status === 'APPROVED' ? 'success' : 'info',
        title:
          response.status === 'APPROVED'
            ? 'Application Approved'
            : 'Additional Documents Required',
      });
      navigate(`/applications/${response.applicationId}/result`, {
        replace: true,
        state: { immediateResult: response },
      });
    } catch (err) {
      const apiError = normalizeApiError(err);
      if (apiError.fieldErrors) {
        for (const [field, message] of Object.entries(apiError.fieldErrors)) {
          if (field in values) {
            setError(field as keyof ApplicationFormValues, { message });
          }
        }
      }
      setSubmitError(apiError.message);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Applications" title="Apply for a Credit Card" />
        <LoadingState variant="skeleton" rows={5} />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Applications" title="Apply for a Credit Card" />
        <ErrorState message={loadError} onRetry={loadProfile} />
      </div>
    );
  }

  if (profileMissing || !profile) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Applications" title="Apply for a Credit Card" />
        <EmptyState
          icon={<ShieldAlert className="h-5 w-5" />}
          title="Customer profile required first"
          description="Please complete your customer profile before starting a credit card application."
          action={
            <Link to="/profile">
              <Button>Complete Profile</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const progressPercent = (step / WIZARD_STEPS.length) * 100;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Applications"
        title="Apply for a Credit Card"
        description="Complete all three steps to receive an automated credit score and decision."
      />

      {/* Stepper & Progress Bar */}
      <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {WIZARD_STEPS.map((item) => {
            const isCurrent = item.number === step;
            const isComplete = item.number < step;
            return (
              <div key={item.number} className="flex items-center gap-3">
                <div
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold',
                    isComplete
                      ? 'bg-[#047857] text-white'
                      : isCurrent
                        ? 'bg-[#0F172A] text-white'
                        : 'bg-[#F0F2F5] text-[#64748B]',
                  )}
                >
                  {isComplete ? <CheckCircle2 className="h-4 w-4" /> : item.number}
                </div>
                <span
                  className={cn(
                    'text-sm font-medium',
                    isCurrent ? 'text-[#0F172A]' : 'text-[#64748B]',
                  )}
                >
                  {item.title}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#F0F2F5]">
          <div
            className="h-full bg-[#0F172A] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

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
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Step 1 — Personal Details
                </h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  Verified from your authenticated customer profile. To update your phone number,
                  visit Profile.
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Full name" htmlFor="app-fullName">
                  <Input id="app-fullName" value={profile.fullName} readOnly className="bg-[#F0F2F5]" />
                </FormField>
                <FormField label="Email address" htmlFor="app-email">
                  <Input id="app-email" value={profile.email} readOnly className="bg-[#F0F2F5]" />
                </FormField>
                <FormField label="Phone number" htmlFor="app-phone">
                  <Input id="app-phone" value={profile.phone} readOnly className="bg-[#F0F2F5]" />
                </FormField>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Step 2 — Employment &amp; Income Details
                </h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  All salary thresholds and credit limits are evaluated in USD.
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  label="Employer name"
                  htmlFor="app-employerName"
                  required
                  error={errors.employerName?.message}
                >
                  <Input
                    id="app-employerName"
                    hasError={Boolean(errors.employerName)}
                    {...register('employerName')}
                  />
                </FormField>

                <FormField
                  label="Employment type"
                  htmlFor="app-employmentType"
                  required
                  error={errors.employmentType?.message}
                >
                  <Select
                    id="app-employmentType"
                    options={[
                      { value: 'SALARIED', label: 'Salaried' },
                      { value: 'SELF_EMPLOYED', label: 'Self Employed' },
                      { value: 'UNEMPLOYED', label: 'Unemployed' },
                    ]}
                    hasError={Boolean(errors.employmentType)}
                    {...register('employmentType')}
                  />
                </FormField>

                <FormField
                  label="Annual salary (USD)"
                  htmlFor="app-annualSalary"
                  required
                  error={errors.annualSalary?.message}
                >
                  <Input
                    id="app-annualSalary"
                    type="number"
                    step="0.01"
                    min="0.01"
                    hasError={Boolean(errors.annualSalary)}
                    {...register('annualSalary')}
                  />
                </FormField>

                <FormField label="Salary currency" htmlFor="app-salaryCurrency" required>
                  <Input id="app-salaryCurrency" value="USD" readOnly className="bg-[#F0F2F5]" />
                </FormField>

                <FormField
                  label="Existing credit cards"
                  htmlFor="app-existingCardCount"
                  required
                  error={errors.existingCardCount?.message}
                >
                  <Input
                    id="app-existingCardCount"
                    type="number"
                    min="0"
                    step="1"
                    hasError={Boolean(errors.existingCardCount)}
                    {...register('existingCardCount')}
                  />
                </FormField>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Step 3 — Identity Details &amp; Review
                </h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  Document verification is simulated (mock KYC). Review all values before submitting.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Document type" htmlFor="app-docType" required>
                  <Select
                    id="app-docType"
                    options={[{ value: 'PAN', label: 'PAN (Simulated)' }]}
                    {...register('docType')}
                  />
                </FormField>

                <FormField
                  label="PAN number"
                  htmlFor="app-docNumber"
                  required
                  hint={`Saved profile PAN: ${profile.docNumberMasked}`}
                  error={errors.docNumber?.message}
                >
                  <Input
                    id="app-docNumber"
                    placeholder="ABCDE1234F"
                    className="uppercase font-mono"
                    hasError={Boolean(errors.docNumber)}
                    {...register('docNumber')}
                  />
                </FormField>
              </div>

              {/* Review Summary */}
              <div className="rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Application Summary
                </h3>
                <dl className="mt-3 grid gap-3 sm:grid-cols-3 text-sm">
                  <div>
                    <dt className="text-xs text-[#64748B]">Applicant</dt>
                    <dd className="font-medium text-[#0F172A]">{profile.fullName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#64748B]">Employer</dt>
                    <dd className="font-medium text-[#0F172A]">
                      {watchedValues.employerName || '—'} ({watchedValues.employmentType})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#64748B]">Annual Salary</dt>
                    <dd className="font-mono font-medium text-[#0F172A]">
                      {formatUsd(Number(watchedValues.annualSalary || 0))} USD
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#64748B]">Existing Cards</dt>
                    <dd className="font-mono font-medium text-[#0F172A]">
                      {watchedValues.existingCardCount}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#64748B]">Document</dt>
                    <dd className="font-mono font-medium text-[#0F172A]">
                      {watchedValues.docType} —{' '}
                      {watchedValues.docNumber ? watchedValues.docNumber.toUpperCase() : '—'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="space-y-1">
                <Checkbox
                  id="app-consent"
                  label="I confirm that the above details are accurate for simulated credit evaluation."
                  {...register('consentAccepted')}
                />
                {errors.consentAccepted?.message && (
                  <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                    {errors.consentAccepted.message}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Wizard Navigation */}
          <div className="flex items-center justify-between border-t border-[#E4E7EC] pt-5">
            <div>
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => s - 1)}
                  leftIcon={<ArrowLeft className="h-4 w-4" />}
                >
                  Previous
                </Button>
              )}
            </div>
            <div>
              {step < 3 ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Next Step
                </Button>
              ) : (
                <Button type="submit" loading={isSubmitting}>
                  Submit Application
                </Button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
