'use client';

import React, { useMemo, useState } from 'react';
import { LANGUAGE_OPTIONS } from '@tigomara/shared';
import { useLanguage } from '@/components/LanguageProvider';
import { useFinance } from '@/lib/financeData';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function SettingsPage() {
  const { lang, setLanguage, t } = useLanguage();
  const { userId, settings, isOnline, pendingSyncCount, syncNow, refresh } = useFinance();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  async function toggleAlerts(field: 'notifications_enabled' | 'budget_alerts_enabled', val: boolean) {
    if (!userId) return;
    await supabase.from('user_settings').update({ [field]: val }).eq('user_id', userId);
    setSavedMsg('Saved.');
    await refresh();
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <h1 className="text-2xl font-bold">{t('settings_title')}</h1>
      {savedMsg && <div className="rounded-xl bg-[#15803D]/20 px-4 py-2 text-xs text-[#86EFAC]">{savedMsg}</div>}

      <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#E6C983]">{t('lang_label')}</h2>
        <div className="grid grid-cols-3 gap-2">
          {LANGUAGE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => {
                setLanguage(opt.code);
                setSavedMsg(`${opt.nativeName} selected.`);
              }}
              className={`rounded-xl py-3 text-sm font-semibold cursor-pointer border transition ${
                lang === opt.code
                  ? 'border-[#D4AF63] bg-[#D4AF63] text-[#111215]'
                  : 'border-[#2D313B] bg-[#111215] text-[#FAF8F4]'
              }`}
            >
              {opt.nativeName}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3">
        <h2 className="text-sm font-bold">{t('settings_notifications')}</h2>
        <label className="flex items-center justify-between text-sm">
          <span>Payment Reminder Alerts</span>
          <input
            type="checkbox"
            checked={settings?.notifications_enabled ?? true}
            onChange={(e) => toggleAlerts('notifications_enabled', e.target.checked)}
          />
        </label>
        <label className="flex items-center justify-between text-sm">
          <span>Budget Threshold Alerts (80% / 100%)</span>
          <input
            type="checkbox"
            checked={settings?.budget_alerts_enabled ?? true}
            onChange={(e) => toggleAlerts('budget_alerts_enabled', e.target.checked)}
          />
        </label>
      </div>

      <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold">{t('settings_sync_status')}</h2>
          <p className="text-xs text-[#A4A9B6]">
            {isOnline ? t('status_online') : t('status_offline')} ·{' '}
            {pendingSyncCount > 0 ? t('status_pending_sync', { count: pendingSyncCount }) : t('status_synced')}
          </p>
        </div>
        <button type="button" onClick={() => syncNow()} className="rounded-full bg-[#D4AF63] px-4 py-2 text-xs font-bold text-[#111215] cursor-pointer">
          {t('action_sync_now')}
        </button>
      </div>
    </div>
  );
}
