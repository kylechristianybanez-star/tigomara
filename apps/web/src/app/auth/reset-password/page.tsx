'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { validateEmail } from '@tigomara/shared';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useLanguage } from '@/components/LanguageProvider';

export default function ResetPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const check = validateEmail(email);
    if (!check.ok || !check.value) {
      setError(t(check.errorCode ?? 'err_email_invalid'));
      return;
    }
    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      await supabase.auth.resetPasswordForEmail(check.value, {
        redirectTo: `${window.location.origin}/auth/login`,
      });
      setSent(true);
    } catch {
      setError(t('err_generic'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#111215] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#2D313B] bg-[#181A1F] p-7">
        <h1 className="text-2xl font-bold text-[#FAF8F4]">{t('auth_reset_title')}</h1>
        <p className="mt-1.5 text-sm text-[#A4A9B6]">{t('auth_reset_subtitle')}</p>

        {sent ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-[#15803D]/60 bg-[#15803D]/15 px-4 py-3 text-sm text-[#86EFAC]">
              {t('auth_reset_sent')}
            </div>
            <Link href="/auth/login" className="block text-center text-sm font-semibold text-[#D4AF63]">
              {t('action_back')} → {t('action_sign_in')}
            </Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {error && <div className="rounded-xl bg-[#B91C1C]/15 px-4 py-3 text-xs text-[#FCA5A5]">{error}</div>}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-4 py-3 text-sm text-[#FAF8F4] focus:border-[#D4AF63] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#D4AF63] py-3 text-sm font-bold text-[#111215] cursor-pointer"
            >
              {loading ? t('status_loading') : t('auth_send_reset')}
            </button>
            <Link href="/auth/login" className="block text-center text-xs text-[#A4A9B6] hover:text-[#FAF8F4]">
              {t('action_back')}
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}
