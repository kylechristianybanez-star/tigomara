'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { validateEmail } from '@tigomara/shared';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { LanguageSwitcher, useLanguage } from '@/components/LanguageProvider';

function LoginForm() {
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/app';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const emailCheck = validateEmail(email);
    if (!emailCheck.ok || !emailCheck.value) {
      setError(t(emailCheck.errorCode ?? 'err_email_invalid'));
      return;
    }
    if (!password) {
      setError(t('err_password_short'));
      return;
    }
    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: emailCheck.value,
        password,
      });
      if (authError) {
        setError(authError.message);
      } else {
        router.replace(nextPath.startsWith('/app') ? nextPath : '/app');
        router.refresh();
      }
    } catch {
      setError(t('err_generic'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#111215] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/branding/logo-symbol.svg" alt="Tigomara" className="h-9 w-9 rounded-xl" />
            <span className="font-bold tracking-[0.14em] text-[#FAF8F4]">TIGOMARA</span>
          </Link>
          <LanguageSwitcher compact />
        </div>

        <div className="rounded-3xl border border-[#2D313B] bg-[#181A1F] p-7 shadow-2xl">
          <h1 className="text-2xl font-bold text-[#FAF8F4]">{t('auth_login_title')}</h1>
          <p className="mt-1.5 text-sm text-[#A4A9B6]">{t('auth_login_subtitle')}</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-[#B91C1C]/60 bg-[#B91C1C]/15 px-4 py-3 text-xs text-[#FCA5A5]">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#C8CCD6] mb-1.5">{t('auth_email')}</label>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-4 py-3 text-sm text-[#FAF8F4] focus:border-[#D4AF63] focus:outline-none"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#C8CCD6] mb-1.5">{t('auth_password')}</label>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-4 py-3 text-sm text-[#FAF8F4] focus:border-[#D4AF63] focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <Link href="/auth/reset-password" className="text-xs text-[#D4AF63] hover:underline">
                {t('auth_forgot_password')}
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="tg-sheen w-full rounded-full bg-gradient-to-r from-[#D4AF63] to-[#E6C983] py-3 text-sm font-bold text-[#111215] disabled:opacity-60 cursor-pointer"
            >
              {loading ? t('status_loading') : t('action_sign_in')}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#A4A9B6]">
            {t('auth_no_account')}{' '}
            <Link href="/auth/register" className="font-semibold text-[#D4AF63] hover:underline">
              {t('action_create_account')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#111215]" />}>
      <LoginForm />
    </Suspense>
  );
}
