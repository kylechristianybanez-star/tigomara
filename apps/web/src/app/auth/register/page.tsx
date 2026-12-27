'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { validateEmail, validatePassword } from '@tigomara/shared';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { LanguageSwitcher, useLanguage } from '@/components/LanguageProvider';

export default function RegisterPage() {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const emailCheck = validateEmail(email);
    if (!emailCheck.ok || !emailCheck.value) {
      setError(t(emailCheck.errorCode ?? 'err_email_invalid'));
      return;
    }
    const pwCheck = validatePassword(password);
    if (!pwCheck.ok) {
      setError(t(pwCheck.errorCode ?? 'err_password_short'));
      return;
    }

    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error: authError } = await supabase.auth.signUp({
        email: emailCheck.value,
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (authError) {
        setError(authError.message);
      } else if (data.session) {
        await supabase
          .from('user_settings')
          .update({ language: lang, onboarding_completed: true })
          .eq('user_id', data.session.user.id);
        router.replace('/app');
        router.refresh();
      } else {
        setNotice(t('auth_verify_notice'));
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
          <h1 className="text-2xl font-bold text-[#FAF8F4]">{t('auth_register_title')}</h1>
          <p className="mt-1.5 text-sm text-[#A4A9B6]">{t('auth_register_subtitle')}</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-[#B91C1C]/60 bg-[#B91C1C]/15 px-4 py-3 text-xs text-[#FCA5A5]">
                {error}
              </div>
            )}
            {notice && (
              <div className="rounded-xl border border-[#15803D]/60 bg-[#15803D]/15 px-4 py-3 text-xs text-[#86EFAC]">
                {notice}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#C8CCD6] mb-1.5">{t('auth_full_name')}</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-4 py-3 text-sm text-[#FAF8F4] focus:border-[#D4AF63] focus:outline-none"
                placeholder="Juan Dela Cruz"
              />
            </div>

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
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-4 py-3 text-sm text-[#FAF8F4] focus:border-[#D4AF63] focus:outline-none"
                placeholder="Min. 8 chars, letters & numbers"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="tg-sheen w-full rounded-full bg-gradient-to-r from-[#D4AF63] to-[#E6C983] py-3 text-sm font-bold text-[#111215] disabled:opacity-60 cursor-pointer"
            >
              {loading ? t('status_loading') : t('action_create_account')}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#A4A9B6]">
            {t('auth_have_account')}{' '}
            <Link href="/auth/login" className="font-semibold text-[#D4AF63] hover:underline">
              {t('action_sign_in')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
