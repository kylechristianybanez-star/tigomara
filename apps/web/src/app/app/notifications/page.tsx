'use client';

import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { formatDateLocalized } from '@tigomara/shared';
import { useFinance } from '@/lib/financeData';
import { useLanguage } from '@/components/LanguageProvider';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function NotificationsPage() {
  const { lang, t } = useLanguage();
  const { userId, notifications, refresh } = useFinance();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);
  const [permState, setPermState] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  async function requestPerm() {
    if (typeof Notification === 'undefined') return;
    const res = await Notification.requestPermission();
    setPermState(res);
  }

  async function markAllRead() {
    if (!userId) return;
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId).eq('is_read', false);
    await refresh();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('notif_title')}</h1>
        <div className="flex gap-2">
          {permState !== 'granted' && permState !== 'unsupported' && (
            <button type="button" onClick={requestPerm} className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF63] px-4 py-2 text-xs font-bold text-[#111215] cursor-pointer">
              <Bell className="h-3.5 w-3.5" /> {t('notif_enable')}
            </button>
          )}
          <button type="button" onClick={markAllRead} className="inline-flex items-center gap-1.5 rounded-full border border-[#2D313B] px-4 py-2 text-xs font-semibold cursor-pointer">
            <CheckCheck className="h-3.5 w-3.5" /> {t('notif_mark_read')}
          </button>
        </div>
      </div>

      {permState === 'denied' && (
        <div className="rounded-xl bg-[#B45309]/20 px-4 py-3 text-xs text-[#FBBF24]">
          {t('notif_denied')}
        </div>
      )}

      <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] divide-y divide-[#2D313B]/60">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#8F96A6]">{t('notif_empty')}</div>
        ) : (
          notifications.map((n) => (
            <div key={n.id} className={`px-5 py-3.5 ${n.is_read ? 'opacity-60' : ''}`}>
              <div className="text-sm font-semibold">{n.title}</div>
              <div className="text-xs text-[#A4A9B6] mt-0.5">{n.body}</div>
              <div className="text-[11px] text-[#6B707C] mt-1">{formatDateLocalized(n.created_at, lang)}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
