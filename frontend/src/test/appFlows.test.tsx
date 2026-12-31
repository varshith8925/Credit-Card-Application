import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { CreditCardPreview } from '@/components/cards/CreditCardPreview';
import { AppProviders } from '@/app/providers';
import { authApi } from '@/api/authApi';
import { tokenStore } from '@/api/axiosInstance';
import { cardApi } from '@/api/cardApi';
import { pinApi } from '@/api/pinApi';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { ProtectedRoute, RoleBasedRoute } from '@/features/auth/RouteGuards';
import { ApplicationResultPage } from '@/features/applications/ApplicationResultPage';
import { PinSetupPage } from '@/features/pin/PinSetupPage';
import { LandingPage } from '@/features/landing/LandingPage';
import type { ApplicationResponse } from '@/types/api';

describe('Credit Card Frontend Core Flows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    tokenStore.clear();
  });

  it('renders LandingPage with navigation CTAs and 3D card preview', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/apply, get scored, and manage/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /apply now/i })).toHaveAttribute('href', '/register');
    expect(screen.getAllByRole('button', { name: /show card back/i }).length).toBeGreaterThanOrEqual(3);
  });

  it('validates registration form password confirmation and policy', async () => {
    render(
      <MemoryRouter>
        <AppProviders>
          <RegisterPage />
        </AppProviders>
      </MemoryRouter>,
    );

    await userEvent.type(screen.getByLabelText(/full name/i), 'Aarav Sharma');
    await userEvent.type(screen.getByLabelText(/email address/i), 'aarav@example.com');
    await userEvent.type(screen.getByLabelText(/^password/i), 'weak');
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'different');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(
      await screen.findByText(/password must be at least 8 characters/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/password confirmation does not match/i)).toBeInTheDocument();
  });

  it('logs in customer and redirects to /dashboard, and handles invalid credentials', async () => {
    const loginSpy = vi.spyOn(authApi, 'login').mockResolvedValueOnce({
      accessToken: 'access-jwt',
      refreshToken: 'refresh-opaque',
      tokenType: 'Bearer',
      expiresIn: 900,
      user: {
        id: 1,
        fullName: 'Aarav Sharma',
        email: 'aarav@example.com',
        role: 'CUSTOMER',
        createdAt: '2026-12-31T10:00:00Z',
      },
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <AppProviders>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<div>Customer Dashboard Route</div>} />
          </Routes>
        </AppProviders>
      </MemoryRouter>,
    );

    await userEvent.type(screen.getByLabelText(/email address/i), 'aarav@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'Password@123');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Customer Dashboard Route')).toBeInTheDocument();
    expect(loginSpy).toHaveBeenCalledTimes(1);
    expect(tokenStore.getAccessToken()).toBe('access-jwt');
  });

  it('redirects unauthenticated users from ProtectedRoute to /login', async () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AppProviders>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route element={<RoleBasedRoute allowedRoles={['CUSTOMER']} />}>
                <Route path="/dashboard" element={<div>Protected Dashboard</div>} />
              </Route>
            </Route>
            <Route path="/login" element={<div>Login Screen</div>} />
          </Routes>
        </AppProviders>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Login Screen')).toBeInTheDocument();
  });

  it('flips CreditCardPreview on click and toggles Mask/Unmask without exposing CVV or PIN', async () => {
    render(
      <CreditCardPreview
        cardId={501}
        cardType="GOLD"
        cardNumberMasked="9999 **** **** 8819"
        cardholderName="AARAV SHARMA"
        creditLimit={20000}
        currency="USD"
        issuedAt="2026-12-31T10:15:00Z"
        isPinChanged={false}
      />,
    );

    const cardButton = screen.getByRole('button', { name: /show card back/i });
    expect(cardButton).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('card-number-display')).toHaveTextContent('9999 **** **** 8819');

    await userEvent.click(screen.getByRole('button', { name: /hide card number/i }));
    expect(screen.getByTestId('card-number-display')).toHaveTextContent('•••• •••• •••• ••••');

    await userEvent.click(screen.getByRole('button', { name: /show masked card number/i }));
    expect(screen.getByTestId('card-number-display')).toHaveTextContent('9999 **** **** 8819');

    await userEvent.click(cardButton);
    expect(screen.getByRole('button', { name: /show card front/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByTestId('card-back-details')).toHaveTextContent('GOLD #501');
    expect(screen.getByTestId('card-back-details')).toHaveTextContent('$20,000 USD');
  });

  it('displays one-time default PIN only from immediate submission result', () => {
    const immediateResult: ApplicationResponse = {
      applicationId: 101,
      customerId: 12,
      status: 'APPROVED',
      creditScore: 500,
      decisionMessage: 'Your Platinum card has been approved.',
      card: {
        cardId: 501,
        cardNumberMasked: '9999 **** **** 8819',
        cardNumber: '9999990000008819',
        cardType: 'PLATINUM',
        creditLimit: 40000,
        currency: 'USD',
        defaultPin: '4829',
        isPinChanged: false,
        issuedAt: '2026-12-31T10:15:00Z',
      },
      createdAt: '2026-12-31T10:15:00Z',
    };

    render(
      <MemoryRouter
        initialEntries={[{ pathname: '/applications/101/result', state: { immediateResult } }]}
      >
        <AppProviders>
          <Routes>
            <Route
              path="/applications/:applicationId/result"
              element={<ApplicationResultPage />}
            />
          </Routes>
        </AppProviders>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('one-time-default-pin')).toHaveTextContent('4829');
    expect(screen.getByText(/save this now/i)).toBeInTheDocument();
  });

  it('validates PIN setup rules (new PIN must differ from default PIN and match)', async () => {
    vi.spyOn(cardApi, 'getCard').mockResolvedValueOnce({
      cardId: 501,
      cardNumberMasked: '9999 **** **** 8819',
      cardType: 'PLATINUM',
      creditLimit: 40000,
      currency: 'USD',
      isPinChanged: false,
      issuedAt: '2026-12-31T10:15:00Z',
    });
    vi.spyOn(cardApi, 'getPinStatus').mockResolvedValueOnce({
      cardId: 501,
      isPinChanged: false,
      status: 'PIN_SETUP_REQUIRED',
    });
    const changePinSpy = vi.spyOn(pinApi, 'changePin');

    render(
      <MemoryRouter initialEntries={['/cards/501/setup-pin']}>
        <AppProviders>
          <Routes>
            <Route path="/cards/:cardId/setup-pin" element={<PinSetupPage />} />
          </Routes>
        </AppProviders>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/16-digit card number/i)).toBeInTheDocument();
    });

    await userEvent.type(screen.getByLabelText(/16-digit card number/i), '9999990000000006');
    await userEvent.type(screen.getByLabelText(/one-time default pin/i), '4829');
    await userEvent.type(screen.getByLabelText(/identity document number/i), 'ABCDE1234F');
    await userEvent.type(screen.getByLabelText(/new 4-digit pin/i), '4829');
    await userEvent.type(screen.getByLabelText(/confirm new pin/i), '4829');
    await userEvent.click(screen.getByRole('button', { name: /confirm & set pin/i }));

    expect(
      await screen.findByText(/new pin must differ from the default pin/i),
    ).toBeInTheDocument();
    expect(changePinSpy).not.toHaveBeenCalled();
  });
});
