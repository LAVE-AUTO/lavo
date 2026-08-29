'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/navigation';

type Locale = 'fr' | 'en';

/**
 * Language toggle button (FR / EN).
 * Switches locale while preserving the current pathname.
 */
export function LangToggle() {
  const locale = useLocale() as Locale;
  const tc = useTranslations('common');
  const router = useRouter();
  const pathname = usePathname();

  const switchLocale = (next: Locale) => {
    if (next === locale) return;
    router.replace(pathname, { locale: next });
    // Persist the locale choice in the database for notification dispatch.
    // Fire-and-forget: the cookie remains the source of truth for UI routing.
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    if (token) {
      fetch('/api/v1/me/locale', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ locale: next }),
      }).catch(() => {});
    }
  };

  const base = 'px-2.5 py-1 text-[11px] font-bold tracking-wider transition-colors duration-150';
  const active = 'bg-gold text-dark-bg';
  const inactive = 'bg-transparent text-[#333] dark:text-white';

  return (
    <div
      className="flex border border-gold rounded-[6px] overflow-hidden"
      role="group"
      aria-label={tc('language')}
    >
      {(['fr', 'en'] as Locale[]).map((lang) => (
        <button
          key={lang}
          type="button"
          onClick={() => switchLocale(lang)}
          className={`${base} ${locale === lang ? active : inactive}`}
          aria-pressed={locale === lang}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
