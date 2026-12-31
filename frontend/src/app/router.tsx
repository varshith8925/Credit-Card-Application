import { createBrowserRouter } from 'react-router-dom';
import { AdminLayout, CustomerLayout, PublicLayout } from '@/components/layout';
import { PlaceholderPage } from '@/components/common/PlaceholderPage';
import { AdminApplicationDetailsPage } from '@/features/admin/AdminApplicationDetailsPage';
import { AdminApplicationsPage } from '@/features/admin/AdminApplicationsPage';
import { AdminAuditLogsPage } from '@/features/admin/AdminAuditLogsPage';
import { AdminCardsPage } from '@/features/admin/AdminCardsPage';
import { AdminCreditScoresPage } from '@/features/admin/AdminCreditScoresPage';
import { AdminCustomerDetailsPage } from '@/features/admin/AdminCustomerDetailsPage';
import { AdminCustomersPage } from '@/features/admin/AdminCustomersPage';
import { AdminDashboardPage } from '@/features/admin/AdminDashboardPage';
import { ApplicationDetailsPage } from '@/features/applications/ApplicationDetailsPage';
import { ApplicationHistoryPage } from '@/features/applications/ApplicationHistoryPage';
import { ApplicationResultPage } from '@/features/applications/ApplicationResultPage';
import { ApplyCardPage } from '@/features/applications/ApplyCardPage';
import { ActivityPage } from '@/features/audit/ActivityPage';
import { ForbiddenPage } from '@/features/auth/ForbiddenPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { ProtectedRoute, PublicRoute, RoleBasedRoute } from '@/features/auth/RouteGuards';
import { CardDetailsPage } from '@/features/cards/CardDetailsPage';
import { CardsPage } from '@/features/cards/CardsPage';
import { CreditScorePage } from '@/features/credit-score/CreditScorePage';
import { CustomerDashboardPage } from '@/features/customer/CustomerDashboardPage';
import { ProfilePage } from '@/features/customer/ProfilePage';
import { LandingPage } from '@/features/landing/LandingPage';
import { PinSetupPage } from '@/features/pin/PinSetupPage';

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      {
        element: <PublicRoute />,
        children: [
          { path: '/register', element: <RegisterPage /> },
          { path: '/login', element: <LoginPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <RoleBasedRoute allowedRoles={['CUSTOMER']} />,
        children: [
          {
            element: <CustomerLayout />,
            children: [
              { path: '/dashboard', element: <CustomerDashboardPage /> },
              { path: '/profile', element: <ProfilePage /> },
              { path: '/apply', element: <ApplyCardPage /> },
              { path: '/applications', element: <ApplicationHistoryPage /> },
              { path: '/applications/:applicationId', element: <ApplicationDetailsPage /> },
              { path: '/applications/:applicationId/result', element: <ApplicationResultPage /> },
              { path: '/credit-score', element: <CreditScorePage /> },
              { path: '/cards', element: <CardsPage /> },
              { path: '/cards/:cardId', element: <CardDetailsPage /> },
              { path: '/cards/:cardId/setup-pin', element: <PinSetupPage /> },
              { path: '/activity', element: <ActivityPage /> },
            ],
          },
        ],
      },
      {
        element: <RoleBasedRoute allowedRoles={['ADMIN']} />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              { path: '/admin', element: <AdminDashboardPage /> },
              { path: '/admin/customers', element: <AdminCustomersPage /> },
              { path: '/admin/customers/:customerId', element: <AdminCustomerDetailsPage /> },
              { path: '/admin/applications', element: <AdminApplicationsPage /> },
              { path: '/admin/applications/:applicationId', element: <AdminApplicationDetailsPage /> },
              { path: '/admin/credit-scores', element: <AdminCreditScoresPage /> },
              { path: '/admin/cards', element: <AdminCardsPage /> },
              { path: '/admin/audit-logs', element: <AdminAuditLogsPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '/forbidden', element: <ForbiddenPage /> },
  {
    path: '*',
    element: (
      <div className="mx-auto max-w-md px-4 py-16">
        <PlaceholderPage
          eyebrow="404"
          title="Page not found"
          description="The requested route does not exist."
          phase="Navigation"
        />
      </div>
    ),
  },
]);
