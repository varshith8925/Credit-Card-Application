import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  CreditCard,
  FilePlus2,
  FileText,
  Gauge,
  LayoutDashboard,
  LogOut,
  UserCircle,
} from 'lucide-react';
import { Button, ThemeSwitcher } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { Sidebar, type NavItem } from './Sidebar';
import { Topbar } from './Topbar';

const customerNavItems: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
  { label: 'Profile', to: '/profile', icon: <UserCircle className="h-4 w-4" /> },
  { label: 'Apply for Card', to: '/apply', icon: <FilePlus2 className="h-4 w-4" /> },
  { label: 'Applications', to: '/applications', icon: <FileText className="h-4 w-4" /> },
  { label: 'Credit Score', to: '/credit-score', icon: <Gauge className="h-4 w-4" /> },
  { label: 'My Cards', to: '/cards', icon: <CreditCard className="h-4 w-4" /> },
  { label: 'Activity', to: '/activity', icon: <Activity className="h-4 w-4" /> },
];

export function CustomerLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    showToast({ variant: 'info', title: 'Signed out', description: 'Your session has ended.' });
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A]">
      <Sidebar
        brandLabel="Team911"
        portalLabel="Customer Portal"
        items={customerNavItems}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="lg:pl-64 flex min-h-screen flex-col">
        <Topbar
          title="Customer Portal"
          onMenuOpen={() => setMobileOpen(true)}
          rightSlot={
            <div className="flex items-center gap-3">
              <ThemeSwitcher />
              {user && (
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-semibold text-[#0F172A] leading-none">
                    {user.fullName}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#64748B] leading-none">{user.email}</p>
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                loading={loggingOut}
                onClick={handleLogout}
                leftIcon={<LogOut className="h-3.5 w-3.5" />}
              >
                Sign out
              </Button>
            </div>
          }
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
