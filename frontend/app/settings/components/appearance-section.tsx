'use client';

import { useState, useEffect } from 'react';
import { Moon, Sun, Monitor } from 'lucide-react';
import { useUIStore } from '@/store/ui-store';
import { cn } from '@/lib/utils';

type ThemeOption = 'light' | 'dark' | 'system';

interface OptionProps {
  value: ThemeOption;
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

function ThemeOption({ icon, label, active, onClick }: OptionProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-1 flex-col items-center gap-2 rounded-lg border-2 p-4 transition-all hover:bg-muted/60',
        active ? 'border-primary bg-primary/5' : 'border-border bg-background',
      )}
      aria-pressed={active}
    >
      <span className={cn('h-5 w-5', active ? 'text-primary' : 'text-muted-foreground')}>
        {icon}
      </span>
      <span className={cn('text-sm font-medium', active ? 'text-primary' : 'text-foreground')}>
        {label}
      </span>
    </button>
  );
}

export function AppearanceSection() {
  const { isDarkMode, setIsDarkMode } = useUIStore();
  const [mounted, setMounted] = useState(false);
  const [themePref, setThemePref] = useState<ThemeOption>('system');

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDarkMode(mq.matches);
  }, []);

  if (!mounted) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex-1 h-24 rounded-lg bg-muted/50 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isEffectiveDark = themePref === 'system' ? systemDark : isDarkMode;
  const current: ThemeOption = themePref === 'system' ? (systemDark ? 'dark' : 'light') : (isDarkMode ? 'dark' : 'light');

  const select = (theme: ThemeOption) => {
    setThemePref(theme);
    if (theme === 'system') {
      setIsDarkMode(window.matchMedia('(prefers-color-scheme: dark)').matches);
    } else {
      setIsDarkMode(theme === 'dark');
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Choose how FlowIQ looks for you. Select a single theme, or sync with your system setting.
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <ThemeOption
          value="light"
          icon={<Sun className="h-5 w-5" />}
          label="Light"
          active={current === 'light'}
          onClick={() => select('light')}
        />
        <ThemeOption
          value="dark"
          icon={<Moon className="h-5 w-5" />}
          label="Dark"
          active={current === 'dark'}
          onClick={() => select('dark')}
        />
        <ThemeOption
          value="system"
          icon={<Monitor className="h-5 w-5" />}
          label="System"
          active={themePref === 'system'}
          onClick={() => select('system')}
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Current theme: <strong>{isEffectiveDark ? 'Dark' : 'Light'}</strong>
        {themePref === 'system' && <span> (synced with system)</span>}
      </p>
    </div>
  );
}
