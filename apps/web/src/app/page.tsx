'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Calculator,
  CalendarClock,
  Camera,
  ChevronDown,
  Download,
  Globe2,
  Laptop,
  Lock,
  PiggyBank,
  Play,
  ShieldCheck,
  Smartphone,
  Wallet,
  WifiOff,
  CheckCircle2,
  ArrowRight,
  Monitor,
  Tablet,
} from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { PublicFooter, PublicHeader } from '@/components/PublicChrome';
import {
  AnimatedCounter,
  HeroInteractiveStage,
  MagneticWrap,
  Reveal,
  ScrollProgressBar,
  ScrollToTopCircle,
  SpotlightCard,
} from '@/components/EditorialEffects';

const APK_DOWNLOAD_URL =
  process.env.NEXT_PUBLIC_APK_DOWNLOAD_URL ||
  'https://github.com/kylechristianybanez-star/tigomara/releases/download/v1.0.2/Tigomara.apk';
const APK_RELEASE_PAGE_URL =
  'https://github.com/kylechristianybanez-star/tigomara/releases/tag/v1.0.2';

export default function HomePage() {
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const videoChapters = [
    { sec: 0, label: t('web_video_ch1') },
    { sec: 5, label: t('web_video_ch2') },
    { sec: 10, label: t('web_video_ch3') },
    { sec: 15, label: t('web_video_ch4') },
    { sec: 20, label: t('web_video_ch5') },
    { sec: 25, label: t('web_video_ch6') },
  ];

  const jumpToChapter = (sec: number, idx: number) => {
    setActiveChapter(idx);
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = sec;
    void el.play().catch(() => {});
  };

  const features = [
    { icon: Wallet, title: t('wallet_title'), body: 'GCash, Maya, GoTyme, SeaBank, BPI, BDO, UnionBank, Coins.ph, Cash & custom wallets with safe transfers.' },
    { icon: PiggyBank, title: t('savings_title'), body: t('savings_rule_note') },
    { icon: Camera, title: t('menu_scanner'), body: t('ocr_subtitle') },
    { icon: Calculator, title: t('calc_title'), body: 'Safe expression parser with %, parentheses, history, and 1-tap handoff to expense, income, transfer, or savings.' },
    { icon: CalendarClock, title: t('cal_title'), body: t('cal_unpaid_note') },
    { icon: BarChart3, title: t('rep_title'), body: 'Daily, weekly, monthly, and yearly analytics with real CSV & PDF exports.' },
    { icon: WifiOff, title: 'Offline-First SQLite Sync', body: 'Record expenses and income offline on Android with idempotent sync queues when back online.' },
    { icon: Globe2, title: 'English · Filipino · Bisaya', body: 'Complete idiomatic translations across mobile, web app, receipts, errors, and public website.' },
  ];

  const faqs = [
    { q: t('web_faq_q1'), a: t('web_faq_a1') },
    { q: t('web_faq_q2'), a: t('web_faq_a2') },
    { q: t('web_faq_q3'), a: t('web_faq_a3') },
    { q: t('web_faq_q4'), a: t('web_faq_a4') },
  ];

  return (
    <div className="min-h-screen bg-[#111215] text-[#FAF8F4]">
      <ScrollProgressBar />
      <PublicHeader />

      {/* Section 2: Hero */}
      <HeroInteractiveStage>
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div
                className="tg-hero-enter inline-flex items-center gap-2 rounded-full border border-[#8C6A3E]/50 bg-[#181A1F] px-3.5 py-1.5 text-xs font-medium text-[#E6C983]"
                style={{ animationDelay: '40ms' }}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t('web_hero_eyebrow')}
              </div>

              <h1
                className="tg-hero-enter text-4xl font-bold tracking-tight text-[#FAF8F4] sm:text-5xl lg:text-6xl leading-[1.08]"
                style={{ animationDelay: '120ms' }}
              >
                {t('web_hero_title')}
              </h1>

              <p
                className="tg-hero-enter max-w-2xl text-base sm:text-lg leading-relaxed text-[#B9BEC9]"
                style={{ animationDelay: '200ms' }}
              >
                {t('web_hero_subtitle')}
              </p>

              <div
                className="tg-hero-enter flex flex-wrap items-center gap-3 pt-2"
                style={{ animationDelay: '280ms' }}
              >
                <MagneticWrap>
                  <Link
                    href="/auth/register"
                    className="tg-sheen inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#E6C983] px-6 py-3.5 text-sm font-bold text-[#111215] shadow-lg shadow-[#D4AF63]/15 transition hover:opacity-95"
                  >
                    {t('web_hero_primary_cta')}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </MagneticWrap>

                <MagneticWrap>
                  <a
                    href="#download"
                    className="inline-flex items-center gap-2 rounded-full border border-[#2D313B] bg-[#181A1F] px-5 py-3.5 text-sm font-semibold text-[#FAF8F4] hover:border-[#D4AF63] hover:text-[#D4AF63] transition"
                  >
                    <Download className="h-4 w-4" />
                    {t('web_hero_secondary_cta')}
                  </a>
                </MagneticWrap>

                <MagneticWrap>
                  <a
                    href="#tutorial"
                    className="inline-flex items-center gap-2 rounded-full border border-[#8C6A3E]/60 bg-[#181A1F]/80 px-5 py-3.5 text-sm font-semibold text-[#E6C983] hover:bg-[#D4AF63]/15 transition"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    {t('web_video_cta')}
                  </a>
                </MagneticWrap>
              </div>

              <div
                className="tg-hero-enter flex flex-wrap items-center gap-4 pt-2 text-xs text-[#A4A9B6]"
                style={{ animationDelay: '340ms' }}
              >
                <span className="inline-flex items-center gap-1.5"><Smartphone className="h-3.5 w-3.5 text-[#D4AF63]" /> Android APK</span>
                <span className="inline-flex items-center gap-1.5"><Tablet className="h-3.5 w-3.5 text-[#D4AF63]" /> iPhone &amp; iPad (Free Web App)</span>
                <span className="inline-flex items-center gap-1.5"><Monitor className="h-3.5 w-3.5 text-[#D4AF63]" /> iMac, Mac &amp; Desktop</span>
              </div>
            </div>

            {/* Original Hero Emblem + Clean Balance Architecture Preview */}
            <div className="lg:col-span-5">
              <div
                className="tg-hero-enter rounded-3xl border border-[#2D313B] bg-gradient-to-b from-[#1A1D24] to-[#131419] p-6 shadow-2xl"
                style={{ animationDelay: '240ms' }}
              >
                <div className="flex items-center justify-between border-b border-[#2D313B] pb-4">
                  <div className="flex items-center gap-3">
                    <img src="/branding/logo-symbol.svg" alt="Tigomara" className="h-10 w-10 rounded-xl" />
                    <div>
                      <div className="text-xs font-semibold tracking-wider text-[#D4AF63] uppercase">
                        {t('brand_name')}
                      </div>
                      <div className="text-xs text-[#A4A9B6]">{t('brand_support_msg')}</div>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#15803D]/20 px-2.5 py-1 text-[11px] font-semibold text-[#4ADE80]">
                    {t('status_synced')}
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="rounded-2xl border border-[#2D313B] bg-[#111215] p-4">
                    <div className="text-[11px] uppercase tracking-wider text-[#8F96A6]">
                      {t('dash_total_balance')} · PHP (₱)
                    </div>
                    <div className="mt-1 text-3xl font-bold tracking-tight text-[#FAF8F4]">
                      ₱0.00
                    </div>
                    <div className="mt-1 text-[11px] text-[#8F96A6]">
                      {t('dash_empty_title')} — no fake sample stats.
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#2D313B] bg-[#181A1F] p-3">
                      <div className="text-[11px] text-[#A4A9B6]">{t('dash_available_balance')}</div>
                      <div className="mt-1 text-sm font-semibold text-[#FAF8F4]">Total − Reserved</div>
                    </div>
                    <div className="rounded-xl border border-[#2D313B] bg-[#181A1F] p-3">
                      <div className="text-[11px] text-[#A4A9B6]">{t('dash_reserved_savings')}</div>
                      <div className="mt-1 text-sm font-semibold text-[#E6C983]">Zero Double-Count</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 pt-1 text-center text-[10px] text-[#A4A9B6]">
                    {[
                      { label: t('qa_add_expense'), color: 'text-[#F87171]' },
                      { label: t('qa_add_income'), color: 'text-[#4ADE80]' },
                      { label: t('qa_scan_receipt'), color: 'text-[#E6C983]' },
                      { label: t('qa_calculator'), color: 'text-[#60A5FA]' },
                    ].map((qa) => (
                      <div key={qa.label} className="rounded-xl border border-[#2D313B] bg-[#181A1F] px-1.5 py-2.5">
                        <div className={`font-semibold leading-tight ${qa.color}`}>{qa.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Genuine Product Capability Stats (zero fabricated customer counts) */}
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { val: 3, suffix: '', label: t('web_stat_languages'), sub: 'EN · FIL · CEB' },
              { val: 10, suffix: '', label: t('web_stat_templates'), sub: 'GCash, Maya, Banks & Cash' },
              { val: 100, suffix: '%', label: t('web_stat_rls'), sub: 'Supabase Postgres RLS' },
              { val: 0, prefix: '₱', suffix: '', label: t('web_stat_cost'), sub: 'Android APK & Web PWA' },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-[#2D313B] bg-[#181A1F]/80 p-5 text-center"
              >
                <div className="text-3xl font-bold text-[#E6C983]">
                  <AnimatedCounter target={s.val} prefix={s.prefix} suffix={s.suffix} />
                </div>
                <div className="mt-1 text-xs font-semibold text-[#FAF8F4]">{s.label}</div>
                <div className="mt-0.5 text-[11px] text-[#8F96A6]">{s.sub}</div>
              </div>
            ))}
          </div>
        </section>
      </HeroInteractiveStage>

      {/* Section 2b: Product Tutorial & Promo Video */}
      <section id="tutorial" className="border-t border-[#2D313B]/60 bg-[#0D0F14] py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#8C6A3E]/50 bg-[#181A1F] px-3.5 py-1 text-xs font-semibold text-[#E6C983]">
              <Play className="h-3 w-3 fill-current" />
              {t('web_video_eyebrow')}
            </span>
            <h2 className="mt-4 text-2xl sm:text-4xl font-bold text-[#FAF8F4]">
              {t('web_video_title')}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#A4A9B6]">
              {t('web_video_subtitle')}
            </p>
          </Reveal>

          <Reveal delayMs={100} className="mt-10">
            <div className="overflow-hidden rounded-3xl border border-[#8C6A3E]/60 bg-[#111215] shadow-2xl shadow-[#D4AF63]/10">
              <div className="relative aspect-video w-full bg-[#0B0C0F]">
                <video
                  ref={videoRef}
                  controls
                  playsInline
                  preload="metadata"
                  poster="/media/tigomara-poster.png"
                  onTimeUpdate={(e) => {
                    const sec = e.currentTarget.currentTime;
                    setActiveChapter(Math.min(5, Math.floor(sec / 5)));
                  }}
                  className="h-full w-full object-cover"
                >
                  <source src="/media/tigomara-tutorial.mp4" type="video/mp4" />
                  Your browser does not support HTML5 video.
                </video>
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-[#2D313B] bg-[#16181F] p-3 sm:grid-cols-3 lg:grid-cols-6">
                {videoChapters.map((ch, idx) => (
                  <button
                    key={ch.label}
                    type="button"
                    onClick={() => jumpToChapter(ch.sec, idx)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                      activeChapter === idx
                        ? 'border-[#E6C983] bg-[#D4AF63]/20 text-[#F0DCA6]'
                        : 'border-[#2D313B] bg-[#111215] text-[#A4A9B6] hover:border-[#8C6A3E] hover:text-[#FAF8F4]'
                    }`}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Section 3: Interactive Product Preview Across Devices */}
      <section className="border-t border-[#2D313B]/60 bg-[#0E1014] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-bold text-[#FAF8F4]">{t('web_preview_title')}</h2>
            <p className="mt-3 text-sm sm:text-base text-[#A4A9B6]">{t('web_preview_subtitle')}</p>
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <Reveal direction="left">
              <SpotlightCard className="p-6 h-full">
                <Smartphone className="h-6 w-6 text-[#D4AF63]" />
                <h3 className="mt-4 text-lg font-semibold">Android Phone &amp; iPhone</h3>
                <p className="mt-2 text-sm text-[#A4A9B6]">
                  Ergonomic 5-tab navigation (Home, Transactions, Calculator, Calendar, More) with safe-area padding for notched iPhones and gesture bars.
                </p>
              </SpotlightCard>
            </Reveal>
            <Reveal delayMs={80}>
              <SpotlightCard className="p-6 h-full">
                <Tablet className="h-6 w-6 text-[#D4AF63]" />
                <h3 className="mt-4 text-lg font-semibold">iPad &amp; Android Tablets</h3>
                <p className="mt-2 text-sm text-[#A4A9B6]">
                  Adaptive navigation rail and spacious 2-column finance grids for comfortable budgeting, receipt review, and calendar planning.
                </p>
              </SpotlightCard>
            </Reveal>
            <Reveal direction="right" delayMs={160}>
              <SpotlightCard className="p-6 h-full">
                <Laptop className="h-6 w-6 text-[#D4AF63]" />
                <h3 className="mt-4 text-lg font-semibold">iMac, MacBook &amp; Desktop</h3>
                <p className="mt-2 text-sm text-[#A4A9B6]">
                  Full sidebar workspace, keyboard-ready financial calculator, detailed multi-period charts, and instant CSV/PDF report downloads.
                </p>
              </SpotlightCard>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 4: Features */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <h2 className="text-2xl sm:text-4xl font-bold">{t('web_features_title')}</h2>
            <p className="mt-3 text-sm sm:text-base text-[#A4A9B6]">{t('web_features_subtitle')}</p>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, idx) => {
              const Icon = f.icon;
              return (
                <Reveal key={f.title} delayMs={(idx % 4) * 60}>
                  <SpotlightCard className="p-6 h-full">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4AF63]/15 text-[#E6C983]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-[#FAF8F4]">{f.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#A4A9B6]">{f.body}</p>
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: How It Works */}
      <section id="how" className="border-t border-[#2D313B]/60 bg-[#0E1014] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-bold">{t('web_how_title')}</h2>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { n: '01', title: t('web_how_step1_title'), body: t('web_how_step1_body') },
              { n: '02', title: t('web_how_step2_title'), body: t('web_how_step2_body') },
              { n: '03', title: t('web_how_step3_title'), body: t('web_how_step3_body') },
            ].map((s, idx) => (
              <Reveal key={s.n} delayMs={idx * 90}>
                <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-6 h-full">
                  <span className="text-3xl font-bold text-[#D4AF63]">{s.n}</span>
                  <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A4A9B6]">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Application Preview / Screenshots Showcase */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-bold">{t('web_screenshots_title')}</h2>
          </Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { title: t('dash_total_balance'), desc: 'Exact ledger formula: Opening + Confirmed Income − Expenses + Transfers In − Out + Audited Adjustments.', tag: 'Ledger' },
              { title: t('menu_scanner'), desc: 'Camera & gallery capture, 90° rotate, confidence indicators, duplicate warning, and itemized reconciliation.', tag: 'Real OCR' },
              { title: t('cal_title'), desc: 'Monthly, Weekly, Daily, Agenda & Upcoming views with 7/3/1/0-day payment notifications and 30-day estimate.', tag: 'Reminders' },
            ].map((card) => (
              <Reveal key={card.title}>
                <div className="rounded-2xl border border-[#2D313B] bg-gradient-to-br from-[#1B1E26] to-[#13151B] p-6 h-full">
                  <span className="inline-block rounded-full bg-[#D4AF63]/15 px-3 py-1 text-[11px] font-semibold text-[#E6C983]">
                    {card.tag}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{card.title}</h3>
                  <p className="mt-2 text-sm text-[#A4A9B6]">{card.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: Benefits */}
      <section id="about" className="border-t border-[#2D313B]/60 bg-[#0E1014] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <h2 className="text-2xl sm:text-4xl font-bold">{t('web_benefits_title')}</h2>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { icon: CheckCircle2, title: t('web_benefits_1_title'), body: t('web_benefits_1_body') },
              { icon: Smartphone, title: t('web_benefits_2_title'), body: t('web_benefits_2_body') },
              { icon: Lock, title: t('web_benefits_3_title'), body: t('web_benefits_3_body') },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-6">
                  <Icon className="h-6 w-6 text-[#D4AF63]" />
                  <h3 className="mt-3 text-base font-semibold">{b.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A4A9B6]">{b.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 8: FAQ */}
      <section id="faq" className="py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center">
            <h2 className="text-2xl sm:text-4xl font-bold">{t('web_faq_title')}</h2>
          </Reveal>
          <div className="mt-10 space-y-3">
            {faqs.map((item, idx) => {
              const expanded = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-[#2D313B] bg-[#181A1F] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(expanded ? null : idx)}
                    aria-expanded={expanded}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-semibold text-[#FAF8F4] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#D4AF63] transition-transform ${
                        expanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {expanded && (
                    <div className="border-t border-[#2D313B]/60 px-5 py-4 text-sm leading-relaxed text-[#B9BEC9]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 9: Download & Free Apple/Desktop PWA Access */}
      <section id="download" className="border-t border-[#2D313B]/60 bg-[#0E1014] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-bold">{t('web_download_title')}</h2>
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-[#8C6A3E]/60 bg-gradient-to-br from-[#1F2128] to-[#14161B] p-8 flex flex-col">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D4AF63]/15 text-[#E6C983]">
                <Smartphone className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-2xl font-bold">{t('web_download_android_title')}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#B9BEC9]">
                {t('web_download_android_desc')}
              </p>
              <ol className="mt-4 space-y-1.5 text-xs text-[#A4A9B6] list-decimal list-inside flex-1">
                <li>If you opened this inside Facebook or Messenger, tap <strong className="text-[#FAF8F4]">⋯ → Open in Chrome</strong> first.</li>
                <li>Tap <strong className="text-[#FAF8F4]">Download Android APK (v1.0.2 · 49.4 MB)</strong> below.</li>
                <li>Open the downloaded file, allow installs from your browser, and launch <strong className="text-[#FAF8F4]">Tigomara</strong>.</li>
              </ol>
              <p className="mt-3 text-[11px] leading-relaxed text-[#8F96A6]">
                Upgrading or seeing a Play Protect prompt? Uninstall any earlier Tigomara copy first, then tap <strong className="text-[#B9BEC9]">More details → Install anyway</strong>.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={APK_DOWNLOAD_URL}
                  rel="noopener noreferrer"
                  className="tg-sheen inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#E6C983] px-6 py-3 text-sm font-bold text-[#111215]"
                >
                  <Download className="h-4 w-4" />
                  {t('action_download_apk')} (v1.0.2 · 49.4 MB)
                </a>
                <a
                  href={APK_RELEASE_PAGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#8C6A3E]/70 px-5 py-3 text-xs font-semibold text-[#E6C983] hover:bg-[#D4AF63]/15 transition"
                >
                  GitHub Release Page
                </a>
              </div>
            </div>

            <div className="rounded-3xl border border-[#2D313B] bg-[#181A1F] p-8 flex flex-col">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2D313B] text-[#FAF8F4]">
                <Monitor className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-2xl font-bold">{t('web_download_apple_title')}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#B9BEC9]">
                {t('web_download_apple_desc')}
              </p>
              <ol className="mt-4 space-y-1.5 text-xs text-[#A4A9B6] list-decimal list-inside flex-1">
                <li>Open <strong className="text-[#FAF8F4]">Tigomara</strong> in Safari (iPhone/iPad/iMac) or Chrome.</li>
                <li>Tap <strong className="text-[#FAF8F4]">Share</strong> → <strong className="text-[#FAF8F4]">Add to Home Screen</strong> (or Install App).</li>
                <li>Sign in with your account — zero App Store cost.</li>
              </ol>
              <div className="mt-6">
                <Link
                  href="/app"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D4AF63] px-6 py-3 text-sm font-semibold text-[#E6C983] hover:bg-[#D4AF63] hover:text-[#111215] transition"
                >
                  {t('action_open_web_app')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sections 10–12: Privacy, Terms & Contact Links */}
      <section className="py-14 border-t border-[#2D313B]/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-4 md:grid-cols-3">
          <Link href="/privacy" className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 hover:border-[#D4AF63] transition">
            <h3 className="text-sm font-semibold text-[#E6C983]">{t('web_privacy_title')}</h3>
            <p className="mt-1 text-xs text-[#A4A9B6]">Row-level ownership, private receipt storage, zero bank password collection.</p>
          </Link>
          <Link href="/terms" className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 hover:border-[#D4AF63] transition">
            <h3 className="text-sm font-semibold text-[#E6C983]">{t('web_terms_title')}</h3>
            <p className="mt-1 text-xs text-[#A4A9B6]">Personal record-keeping terms, manual wallet disclaimer, and user responsibility.</p>
          </Link>
          <Link href="/contact" className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 hover:border-[#D4AF63] transition">
            <h3 className="text-sm font-semibold text-[#E6C983]">{t('web_contact_title')}</h3>
            <p className="mt-1 text-xs text-[#A4A9B6]">{t('web_contact_body')}</p>
          </Link>
        </div>
      </section>

      <PublicFooter />
      <ScrollToTopCircle />
    </div>
  );
}
