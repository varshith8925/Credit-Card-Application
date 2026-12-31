import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Menu, ShieldCheck, X } from 'lucide-react';
import { Button, ThemeSwitcher } from '@/components/common';

const navLinks = [
  { label: 'Home', href: '/#top' },
  { label: 'Cards', href: '/#card-showcase' },
  { label: 'Features', href: '/#features' },
  { label: 'Benefits', href: '/#benefits' },
  { label: 'About', href: '/#how-it-works' },
];

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F172A]">
      <header className="sticky top-0 z-30 border-b border-[#E4E7EC] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#4F46E5] to-[#0284C7] text-white shadow-xs">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="font-display text-base font-semibold tracking-tight text-[#0F172A]">
              Team911
            </span>
          </Link>

          <nav aria-label="Public navigation" className="hidden md:flex items-center gap-5">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-[#475569] transition-colors hover:text-[#0F172A]"
              >
                {link.label}
              </a>
            ))}
            <div className="h-4 w-px bg-[#E4E7EC]" aria-hidden="true" />
            <ThemeSwitcher />
            <Link
              to="/login"
              className="text-sm font-medium text-[#0F172A] transition-colors hover:text-[#4F46E5]"
            >
              Login
            </Link>
            <Link to="/register">
              <Button
                size="sm"
                className="bg-gradient-to-r from-[#4F46E5] to-[#2563EB] border-transparent text-white hover:from-[#4338CA] hover:to-[#1D4ED8]"
              >
                Apply Now
              </Button>
            </Link>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeSwitcher />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="rounded-lg border border-[#E4E7EC] p-2 text-[#475569] hover:bg-[#F0F2F5]"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#E4E7EC] bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium text-[#475569] hover:text-[#0F172A]"
                >
                  {link.label}
                </a>
              ))}
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-[#0F172A] hover:text-[#4F46E5]"
              >
                Login
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button fullWidth size="sm">
                  Apply Now
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[#E4E7EC] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2 sm:col-span-2">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-[#4F46E5] to-[#0284C7] text-white">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </div>
                <span className="font-display text-sm font-semibold text-[#0F172A]">
                  Team911
                </span>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-[#64748B]">
                Digital Credit Card Application &amp; Management System. Simulated card numbers,
                mock document verification, and demonstration credit scoring.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                Navigation
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#64748B]">
                <li>
                  <a href="/#card-showcase" className="hover:text-[#0F172A]">
                    Cards
                  </a>
                </li>
                <li>
                  <a href="/#features" className="hover:text-[#0F172A]">
                    Features
                  </a>
                </li>
                <li>
                  <a href="/#benefits" className="hover:text-[#0F172A]">
                    Benefits
                  </a>
                </li>
                <li>
                  <a href="/#how-it-works" className="hover:text-[#0F172A]">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="/#security" className="hover:text-[#0F172A]">
                    Security
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                Account
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#64748B]">
                <li>
                  <Link to="/register" className="hover:text-[#0F172A]">
                    Create Account
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-[#0F172A]">
                    Customer &amp; Admin Login
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-2 border-t border-[#E4E7EC] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; {new Date().getFullYear()} Team911 Demonstration Platform.</p>
            <p>All card credentials and identity checks on this site are simulated.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
