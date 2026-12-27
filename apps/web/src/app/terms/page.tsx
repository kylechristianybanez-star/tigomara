'use client';

import React from 'react';
import { PublicFooter, PublicHeader } from '@/components/PublicChrome';
import { useLanguage } from '@/components/LanguageProvider';

export default function TermsPage() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col bg-[#111215] text-[#FAF8F4]">
      <PublicHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-16 sm:px-6 lg:px-8 space-y-6">
        <h1 className="text-3xl font-bold text-[#E6C983]">{t('web_terms_title')}</h1>
        <p className="text-sm text-[#A4A9B6]">Effective Date: December 27, 2026</p>

        <section className="space-y-3 text-sm leading-relaxed text-[#C8CCD6]">
          <h2 className="text-lg font-semibold text-[#FAF8F4]">1. Personal Record-Keeping Tool</h2>
          <p>
            Tigomara is a personal finance management and record-keeping tool. It is not a bank, payment processor, bill-pay service, or licensed financial advisor.
          </p>
          <h2 className="text-lg font-semibold text-[#FAF8F4]">2. Accuracy of OCR &amp; Forecasts</h2>
          <p>
            Optical Character Recognition (OCR) results may contain errors depending on receipt clarity and lighting. You are responsible for reviewing and confirming extracted amounts before saving. Financial forecasts are clearly labeled estimates only.
          </p>
          <h2 className="text-lg font-semibold text-[#FAF8F4]">3. Brand Notice</h2>
          <p>
            Tigomara is a coined product name inspired by the Bisaya word &ldquo;tigom&rdquo; (saving and gathering resources).
          </p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
