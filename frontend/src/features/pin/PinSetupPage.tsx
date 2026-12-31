import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Lock } from 'lucide-react';
import { cardApi } from '@/api/cardApi';
import { pinApi } from '@/api/pinApi';
import { Button, ErrorState, LoadingState, PageHeader } from '@/components/common';
import { FormField, Input, PasswordInput } from '@/components/forms';
import { useToast } from '@/hooks/useToast';
import type { CardResponse, PinStatusResponse } from '@/types/api';
import { normalizeApiError } from '@/utils/errorParser';
import {
  FOUR_DIGIT_PIN_REGEX,
  PAN_REGEX,
  SIXTEEN_DIGIT_CARD_REGEX,
  isValidLuhn,
} from '@/utils/validators';

const changePinSchema = z
  .object({
    cardNumber: z
      .string()
      .trim()
      .transform((val) => val.replace(/\s+/g, ''))
      .refine((val) => SIXTEEN_DIGIT_CARD_REGEX.test(val), 'Card number must contain 16 digits.')
      .refine((val) => isValidLuhn(val), 'Enter a valid 16-digit simulated card number.'),
    firstTimePin: z
      .string()
      .trim()
      .regex(FOUR_DIGIT_PIN_REGEX, 'Default PIN must contain exactly four digits.'),
    docNumber: z
      .string()
      .trim()
      .transform((val) => val.toUpperCase())
      .refine((val) => PAN_REGEX.test(val), 'PAN must match format AAAAA9999A.'),
    newPin: z
      .string()
      .trim()
      .regex(FOUR_DIGIT_PIN_REGEX, 'New PIN must contain exactly four digits.'),
    confirmPin: z
      .string()
      .trim()
      .regex(FOUR_DIGIT_PIN_REGEX, 'PIN confirmation must contain exactly four digits.'),
  })
  .refine((data) => data.newPin === data.confirmPin, {
    message: 'New PIN and confirmation do not match.',
    path: ['confirmPin'],
  })
  .refine((data) => data.newPin !== data.firstTimePin, {
    message: 'New PIN must differ from the default PIN.',
    path: ['newPin'],
  });

type ChangePinFormValues = z.infer<typeof changePinSchema>;

export function PinSetupPage() {
  const { cardId } = useParams<{ cardId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [card, setCard] = useState<CardResponse | null>(null);
  const [pinStatus, setPinStatus] = useState<PinStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePinFormValues>({
    resolver: zodResolver(changePinSchema),
    defaultValues: {
      cardNumber: '',
      firstTimePin: '',
      docNumber: '',
      newPin: '',
      confirmPin: '',
    },
  });

  const loadCardState = useCallback(async () => {
    if (!cardId) return;
    setLoading(true);
    setLoadError(null);
    try {
      const [cardRes, statusRes] = await Promise.all([
        cardApi.getCard(cardId),
        cardApi.getPinStatus(cardId),
      ]);
      setCard(cardRes);
      setPinStatus(statusRes);
    } catch (err) {
      setLoadError(normalizeApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [cardId]);

  useEffect(() => {
    void loadCardState();
  }, [loadCardState]);

  const onSubmit = async (values: ChangePinFormValues) => {
    setSubmitError(null);
    try {
      const response = await pinApi.changePin(values);
      showToast({
        variant: 'success',
        title: 'PIN Configured',
        description: response.message,
      });
      navigate(`/cards/${response.cardId}`, { replace: true });
    } catch (err) {
      const apiError = normalizeApiError(err);
      if (apiError.fieldErrors) {
        for (const [field, message] of Object.entries(apiError.fieldErrors)) {
          if (field in values) {
            setError(field as keyof ChangePinFormValues, { message });
          }
        }
      }
      if (apiError.code === 'PIN_TEMPORARILY_LOCKED') {
        setPinStatus((prev) => (prev ? { ...prev, status: 'TEMPORARILY_LOCKED' } : prev));
      }
      setSubmitError(apiError.message);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Security" title="First-Time PIN Setup" />
        <LoadingState variant="skeleton" rows={4} />
      </div>
    );
  }

  if (loadError || !card) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Security" title="First-Time PIN Setup" />
        <ErrorState message={loadError || 'Unable to load card.'} onRetry={loadCardState} />
      </div>
    );
  }

  const isAlreadyConfigured = pinStatus?.isPinChanged || card.isPinChanged;
  const isLocked = pinStatus?.status === 'TEMPORARILY_LOCKED';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Card ${card.cardNumberMasked}`}
        title="First-Time PIN Setup"
        description="Verify your card number, one-time default PIN, and PAN to configure your 4-digit PIN."
        actions={
          <Link to={`/cards/${card.cardId}`}>
            <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
              Back to Card
            </Button>
          </Link>
        }
      />

      {isAlreadyConfigured ? (
        <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#047857]" />
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                PIN has already been configured
              </h2>
              <p className="mt-1 text-sm text-[#475569]">
                First-time PIN setup is complete for {card.cardNumberMasked}.
              </p>
              <div className="mt-4">
                <Link to={`/cards/${card.cardId}`}>
                  <Button size="sm">Return to Card Details</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : isLocked ? (
        <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-6">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C1C]" />
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                PIN setup is temporarily locked
              </h2>
              <p className="mt-1 text-sm text-[#475569]">
                Too many failed verification attempts occurred. Please wait before trying again.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-xl rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-2xs">
          {submitError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-sm text-[#B91C1C]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField
              label="16-digit card number"
              htmlFor="pin-cardNumber"
              required
              hint={`Enter the full simulated card number for ${card.cardNumberMasked}.`}
              error={errors.cardNumber?.message}
            >
              <Input
                id="pin-cardNumber"
                inputMode="numeric"
                autoComplete="off"
                placeholder="9999990000000000"
                className="font-mono"
                hasError={Boolean(errors.cardNumber)}
                {...register('cardNumber')}
              />
            </FormField>

            <FormField
              label="One-time default PIN"
              htmlFor="pin-firstTimePin"
              required
              error={errors.firstTimePin?.message}
            >
              <PasswordInput
                id="pin-firstTimePin"
                inputMode="numeric"
                maxLength={4}
                autoComplete="off"
                placeholder="4-digit default PIN"
                hasError={Boolean(errors.firstTimePin)}
                {...register('firstTimePin')}
              />
            </FormField>

            <FormField
              label="Identity document number (PAN)"
              htmlFor="pin-docNumber"
              required
              error={errors.docNumber?.message}
            >
              <Input
                id="pin-docNumber"
                autoComplete="off"
                placeholder="ABCDE1234F"
                className="uppercase font-mono"
                hasError={Boolean(errors.docNumber)}
                {...register('docNumber')}
              />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="New 4-digit PIN"
                htmlFor="pin-newPin"
                required
                error={errors.newPin?.message}
              >
                <PasswordInput
                  id="pin-newPin"
                  inputMode="numeric"
                  maxLength={4}
                  autoComplete="new-password"
                  placeholder="4 digits"
                  hasError={Boolean(errors.newPin)}
                  {...register('newPin')}
                />
              </FormField>

              <FormField
                label="Confirm new PIN"
                htmlFor="pin-confirmPin"
                required
                error={errors.confirmPin?.message}
              >
                <PasswordInput
                  id="pin-confirmPin"
                  inputMode="numeric"
                  maxLength={4}
                  autoComplete="new-password"
                  placeholder="4 digits"
                  hasError={Boolean(errors.confirmPin)}
                  {...register('confirmPin')}
                />
              </FormField>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                fullWidth
                loading={isSubmitting}
                leftIcon={<KeyRound className="h-4 w-4" />}
              >
                Confirm &amp; Set PIN
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
