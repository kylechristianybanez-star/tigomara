'use client';

import React from 'react';
import { PublicFooter, PublicHeader } from '@/components/PublicChrome';
import { useLanguage } from '@/components/LanguageProvider';

export default function PrivacyPage() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col bg-[#111215] text-[#FAF8F4]">
      <PublicHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-16 sm:px-6 lg:px-8 space-y-6">
        <h1 className="text-3xl font-bold text-[#E6C983]">{t('web_privacy_title')}</h1>
        <p className="text-sm text-[#A4A9B6]">Effective Date: December 27, 2026</p>

        <section className="space-y-3 text-sm leading-relaxed text-[#C8CCD6]">
          <h2 className="text-lg font-semibold text-[#FAF8F4]">1. Your Financial Data Belongs Strictly to You</h2>
          <p>
            Tigomara enforces PostgreSQL Row Level Security (RLS) so that only your authenticated account can read, create, update, or delete your wallets, transactions, transfers, savings goals, budgets, reminders, and receipts.
          </p>
          <h2 className="text-lg font-semibold text-[#FAF8F4]">2. Zero Banking Credentials Collected</h2>
          <p>{t('wallet_manual_disclaimer')}</p>
          <h2 className="text-lg font-semibold text-[#FAF8F4]">3. Receipt Images &amp; OCR Processing</h2>
          <p>
            On Android, receipt OCR runs entirely on-device using Google ML Kit Text Recognition. On the Web App, OCR runs client-side in your browser using Tesseract.js. Saved receipt images are validated by file signature (magic bytes) and stored inside private per-user storage folders.
          </p>
          <h2 className="text-lg font-semibold text-[#FAF8F4]">4. Data Export &amp; Deletion</h2>
          <p>
            You may export your complete financial data as JSON or delete all financial records from Account Management at any time.
          </p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
