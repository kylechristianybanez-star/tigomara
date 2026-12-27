'use client';

import React from 'react';
import { Mail, ShieldCheck } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/PublicChrome';
import { useLanguage } from '@/components/LanguageProvider';

export default function ContactPage() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col bg-[#111215] text-[#FAF8F4]">
      <PublicHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6 lg:px-8 space-y-6">
        <h1 className="text-3xl font-bold text-[#E6C983]">{t('web_contact_title')}</h1>
        <p className="text-sm leading-relaxed text-[#B9BEC9]">{t('web_contact_body')}</p>

        <div className="grid gap-4 sm:grid-cols-2 pt-2">
          <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-6">
            <Mail className="h-6 w-6 text-[#D4AF63]" />
            <h2 className="mt-3 text-base font-semibold">Support Email</h2>
            <p className="mt-1 text-sm text-[#A4A9B6]">support@tigomara.app (configure your custom domain inbox before public launch)</p>
          </div>
          <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-6">
            <ShieldCheck className="h-6 w-6 text-[#D4AF63]" />
            <h2 className="mt-3 text-base font-semibold">Security &amp; Privacy</h2>
            <p className="mt-1 text-sm text-[#A4A9B6]">Never send banking passwords, PINs, or OTPs via email or support tickets.</p>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
