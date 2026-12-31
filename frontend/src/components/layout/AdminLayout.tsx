import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  CreditCard,
  FileCheck2,
  Gauge,
  LayoutDashboard,
  LogOut,
  Users,
} from 'lucide-react';
import { Badge, Button, ThemeSwitcher } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { Sidebar, type NavItem } from './Sidebar';
import { Topbar } from './Topbar';

const adminNavItems: NavItem[] = [
  { label: 'Overview', to: '/admin', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
  { label: 'Customers', to: '/admin/customers', icon: <Users className="h-4 w-4" /> },
  { label: 'Applications', to: '/admin/applications', icon: <FileCheck2 className="h-4 w-4" /> },
  { label: 'Credit Scores', to: '/admin/credit-scores', icon: <Gauge className="h-4 w-4" /> },
  { label: 'Cards', to: '/admin/cards', icon: <CreditCard className="h-4 w-4" /> },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: <ClipboardList className="h-4 w-4" /> },
];

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    showToast({ variant: 'info', title: 'Signed out', description: 'Admin session ended.' });
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A]">
      <Sidebar
        brandLabel="Team911"
        portalLabel="Admin Monitoring"
        items={adminNavItems}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="lg:pl-64 flex min-h-screen flex-col">
        <Topbar
          title="Monitoring Console"
          onMenuOpen={() => setMobileOpen(true)}
          rightSlot={
            <div className="flex items-center gap-3">
              <ThemeSwitcher />
              <Badge variant="info" className="hidden sm:inline-flex">
                Read-Only Monitoring
              </Badge>
              {user && (
                <div className="hidden md:block text-right">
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
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
