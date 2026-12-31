import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { getHomeRouteForRole } from '@/features/auth/authHelpers';

export function ForbiddenPage() {
  const { user } = useAuth();
  const homePath = user ? getHomeRouteForRole(user.role) : '/';

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] px-4">
      <div className="w-full max-w-md rounded-xl border border-[#E4E7EC] bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-[#0F172A]">Access Denied</h1>
        <p className="mt-2 text-sm text-[#64748B]">
          You do not have permission to view this page with your current account role.
        </p>
        <div className="mt-6">
          <Link to={homePath}>
            <Button>Return to workspace</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
