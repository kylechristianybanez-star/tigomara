'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  isValidLanguageCode,
  LANGUAGE_OPTIONS,
  t as translate,
  type LanguageCode,
  type TranslationKey,
} from '@tigomara/shared';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

const STORAGE_KEY = 'tigomara_language';

interface LanguageContextValue {
  lang: LanguageCode;
  setLanguage: (next: LanguageCode, syncRemote?: boolean) => void;
  t: (key: TranslationKey | string, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLanguage: () => {},
  t: (key, params) => translate('en', key, params),
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<LanguageCode>('en');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (isValidLanguageCode(saved)) {
        setLang(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage restriction
    }

    // Register service worker for Apple/Desktop/Android PWA offline shell
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
  }, []);

  const setLanguage = useCallback((next: LanguageCode, syncRemote = true) => {
    setLang(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
      document.cookie = `tg_lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = next;
    } catch {
      // Ignore
    }
    if (syncRemote) {
      const supabase = getSupabaseBrowserClient();
      supabase.auth.getUser().then(({ data }: { data: { user: { id: string } | null } }) => {
        if (data?.user?.id) {
          supabase
            .from('user_settings')
            .update({ language: next })
            .eq('user_id', data.user.id)
            .then(() => undefined);
        }
      }).catch(() => undefined);
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey | string, params?: Record<string, string | number>) =>
      translate(lang, key, params),
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageSwitcher({
  compact = false,
  className = '',
}: {
  compact?: boolean;
  className?: string;
}) {
  const { lang, setLanguage } = useLanguage();
  return (
    <div
      className={`inline-flex items-center rounded-full border border-[#2D313B] bg-[#181A1F] p-0.5 ${className}`}
      role="group"
      aria-label="Language selector"
    >
      {LANGUAGE_OPTIONS.map((opt) => {
        const active = opt.code === lang;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLanguage(opt.code)}
            aria-pressed={active}
            className={`rounded-full transition-colors cursor-pointer whitespace-nowrap ${
              compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs font-medium'
            } ${
              active
                ? 'bg-[#D4AF63] text-[#111215] font-semibold'
                : 'text-[#A4A9B6] hover:text-[#FAF8F4]'
            }`}
          >
            {compact ? opt.code.toUpperCase() : opt.nativeName}
          </button>
        );
      })}
    </div>
  );
}
