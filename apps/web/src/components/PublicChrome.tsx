'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { LanguageSwitcher, useLanguage } from './LanguageProvider';

export function PublicHeader() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#2D313B]/80 bg-[#111215]/90 backdrop-blur-md safe-pt">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/branding/logo-symbol.svg"
            alt="Tigomara"
            className="h-9 w-9 rounded-xl"
          />
          <span className="text-lg font-bold tracking-[0.14em] text-[#FAF8F4]">
            TIGOMARA
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm text-[#C8CCD6]" aria-label="Primary">
          <Link href="/#tutorial" className="hover:text-[#D4AF63] transition">{t('web_nav_video')}</Link>
          <Link href="/#features" className="hover:text-[#D4AF63] transition">{t('web_nav_features')}</Link>
          <Link href="/#how" className="hover:text-[#D4AF63] transition">{t('web_nav_how')}</Link>
          <Link href="/#faq" className="hover:text-[#D4AF63] transition">{t('web_nav_faq')}</Link>
          <Link href="/#download" className="hover:text-[#D4AF63] transition">{t('web_nav_download')}</Link>
          <Link href="/contact" className="hover:text-[#D4AF63] transition">{t('web_contact_title')}</Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <LanguageSwitcher compact />
          <Link
            href="/auth/login"
            className="rounded-full border border-[#2D313B] px-4 py-2 text-xs font-semibold text-[#FAF8F4] hover:border-[#D4AF63] hover:text-[#D4AF63] transition whitespace-nowrap"
          >
            {t('action_sign_in')}
          </Link>
          <Link
            href="/auth/register"
            className="tg-sheen rounded-full bg-gradient-to-r from-[#D4AF63] to-[#E6C983] px-4 py-2 text-xs font-bold text-[#111215] shadow-md hover:opacity-95 transition whitespace-nowrap"
          >
            {t('action_create_account')}
          </Link>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <LanguageSwitcher compact />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            className="rounded-xl border border-[#2D313B] p-2 text-[#FAF8F4]"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#2D313B] bg-[#181A1F] px-4 py-4 space-y-3">
          <Link onClick={() => setOpen(false)} href="/#tutorial" className="block py-1.5 text-sm text-[#E6C983] font-semibold">{t('web_nav_video')}</Link>
          <Link onClick={() => setOpen(false)} href="/#features" className="block py-1.5 text-sm text-[#FAF8F4]">{t('web_nav_features')}</Link>
          <Link onClick={() => setOpen(false)} href="/#how" className="block py-1.5 text-sm text-[#FAF8F4]">{t('web_nav_how')}</Link>
          <Link onClick={() => setOpen(false)} href="/#faq" className="block py-1.5 text-sm text-[#FAF8F4]">{t('web_nav_faq')}</Link>
          <Link onClick={() => setOpen(false)} href="/#download" className="block py-1.5 text-sm text-[#FAF8F4]">{t('web_nav_download')}</Link>
          <Link onClick={() => setOpen(false)} href="/privacy" className="block py-1.5 text-sm text-[#A4A9B6]">{t('web_privacy_title')}</Link>
          <Link onClick={() => setOpen(false)} href="/terms" className="block py-1.5 text-sm text-[#A4A9B6]">{t('web_terms_title')}</Link>
          <Link onClick={() => setOpen(false)} href="/contact" className="block py-1.5 text-sm text-[#A4A9B6]">{t('web_contact_title')}</Link>
          <div className="flex gap-2 pt-2">
            <Link href="/auth/login" className="flex-1 rounded-full border border-[#2D313B] py-2.5 text-center text-sm font-semibold text-[#FAF8F4]">
              {t('action_sign_in')}
            </Link>
            <Link href="/auth/register" className="flex-1 rounded-full bg-[#D4AF63] py-2.5 text-center text-sm font-bold text-[#111215]">
              {t('action_create_account')}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#2D313B] bg-[#0D0E11] py-12 safe-pb">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <img
              src="/branding/logo-primary-dark.svg"
              alt="Tigomara"
              className="h-10 w-auto"
            />
            <p className="text-xs leading-relaxed text-[#A4A9B6]">
              {t('brand_origin_note')}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D4AF63] mb-3">
              {t('brand_name')}
            </h3>
            <ul className="space-y-2 text-sm text-[#A4A9B6]">
              <li><Link href="/#features" className="hover:text-[#FAF8F4]">{t('web_nav_features')}</Link></li>
              <li><Link href="/#how" className="hover:text-[#FAF8F4]">{t('web_nav_how')}</Link></li>
              <li><Link href="/#download" className="hover:text-[#FAF8F4]">{t('web_nav_download')}</Link></li>
              <li><Link href="/app" className="hover:text-[#FAF8F4]">{t('action_open_web_app')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D4AF63] mb-3">
              Legal
            </h3>
            <ul className="space-y-2 text-sm text-[#A4A9B6]">
              <li><Link href="/privacy" className="hover:text-[#FAF8F4]">{t('web_privacy_title')}</Link></li>
              <li><Link href="/terms" className="hover:text-[#FAF8F4]">{t('web_terms_title')}</Link></li>
              <li><Link href="/contact" className="hover:text-[#FAF8F4]">{t('web_contact_title')}</Link></li>
              <li><Link href="/#faq" className="hover:text-[#FAF8F4]">{t('web_nav_faq')}</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D4AF63]">
              {t('lang_label')}
            </h3>
            <LanguageSwitcher />
            <p className="text-xs text-[#6B707C]">
              {t('wallet_manual_disclaimer')}
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-[#2D313B]/60 pt-6 text-center text-xs text-[#6B707C]">
          {t('web_footer_rights', { year })}
        </div>
      </div>
    </footer>
  );
}
