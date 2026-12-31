import type { ReactNode } from 'react';
import { Menu } from 'lucide-react';

export interface TopbarProps {
  title?: string;
  onMenuOpen: () => void;
  rightSlot?: ReactNode;
}

export function Topbar({ title, onMenuOpen, rightSlot }: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E4E7EC] bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuOpen}
          aria-label="Open navigation menu"
          className="rounded-lg border border-[#E4E7EC] p-2 text-[#475569] hover:bg-[#F0F2F5] hover:text-[#0F172A] lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>
        {title && <span className="text-sm font-medium text-[#475569]">{title}</span>}
      </div>
      <div className="flex items-center gap-3">{rightSlot}</div>
    </header>
  );
}
