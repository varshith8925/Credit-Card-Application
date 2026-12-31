import { Moon, Sparkles, Sun } from 'lucide-react';
import type { AppTheme } from '@/context/themeContextValue';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/utils/cn';

const THEMES: Array<{ id: AppTheme; label: string; icon: typeof Sun }> = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'vibrant', label: 'Colorful', icon: Sparkles },
  { id: 'dark', label: 'Dark', icon: Moon },
];

export function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Theme switcher"
      className={cn(
        'inline-flex items-center rounded-lg border border-[#E4E7EC] bg-[#F0F2F5] p-0.5',
        'theme-switcher-track',
        className,
      )}
    >
      {THEMES.map((item) => {
        const Icon = item.icon;
        const active = theme === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setTheme(item.id)}
            aria-pressed={active}
            title={`${item.label} theme`}
            className={cn(
              'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-all duration-150 cursor-pointer',
              active
                ? 'bg-white text-[#0F172A] shadow-2xs theme-switcher-active'
                : 'text-[#64748B] hover:text-[#0F172A]',
            )}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
