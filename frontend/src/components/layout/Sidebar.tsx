import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { ShieldCheck, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
  end?: boolean;
}

export interface SidebarProps {
  brandLabel: string;
  portalLabel: string;
  items: NavItem[];
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({
  brandLabel,
  portalLabel,
  items,
  mobileOpen,
  onMobileClose,
}: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#E4E7EC]">
      <div className="flex h-16 items-center justify-between border-b border-[#E4E7EC] px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F172A] text-white">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-[#0F172A] leading-none">
              {brandLabel}
            </p>
            <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-[#64748B] leading-none">
              {portalLabel}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onMobileClose}
          aria-label="Close navigation menu"
          className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F0F2F5] hover:text-[#0F172A] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label={`${portalLabel} navigation`} className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onMobileClose}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150',
                isActive
                  ? 'bg-[#0F172A] text-white'
                  : 'text-[#475569] hover:bg-[#F0F2F5] hover:text-[#0F172A]',
              )
            }
          >
            <span className="shrink-0" aria-hidden="true">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-[#E4E7EC] px-4 py-3">
        <p className="text-[11px] text-[#64748B]">
          Simulated banking environment. Credentials and cards are for demonstration only.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div
            className="fixed inset-0 bg-[#0F172A]/40"
            onClick={onMobileClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw]">{navContent}</aside>
        </div>
      )}
    </>
  );
}
