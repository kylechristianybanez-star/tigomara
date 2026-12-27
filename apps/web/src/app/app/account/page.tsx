'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, LogOut, Trash2 } from 'lucide-react';
import { useFinance } from '@/lib/financeData';
import { useLanguage } from '@/components/LanguageProvider';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function AccountPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const { userId, email, profile, refresh } = useFinance();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    setFullName(profile?.full_name ?? '');
  }, [profile?.full_name]);

  async function updateProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    const { error } = await supabase
      .from('user_profiles')
      .update({ full_name: fullName.trim() })
      .eq('user_id', userId);
    setMsg(error ? error.message : 'Profile updated.');
    await refresh();
  }

  async function exportJson() {
    const { data, error } = await supabase.rpc('export_user_financial_data');
    if (error || !data) {
      setMsg(error?.message ?? t('err_generic'));
      return;
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tigomara-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function deleteAllData() {
    if (deleteConfirm !== 'DELETE') {
      setMsg('Type DELETE to confirm.');
      return;
    }
    const { error } = await supabase.rpc('delete_my_account_data');
    if (error) {
      setMsg(error.message);
      return;
    }
    await supabase.auth.signOut();
    router.replace('/');
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace('/auth/login');
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <h1 className="text-2xl font-bold">{t('account_title')}</h1>
      {msg && <div className="rounded-xl bg-[#1F222A] px-4 py-2.5 text-xs text-[#E6C983]">{msg}</div>}

      <form onSubmit={updateProfile} className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3">
        <h2 className="text-sm font-bold">{t('account_profile')}</h2>
        <div className="text-xs text-[#8F96A6]">{email}</div>
        <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={t('auth_full_name')} className="w-full rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2.5 text-sm" />
        <button type="submit" className="rounded-full bg-[#D4AF63] px-5 py-2 text-xs font-bold text-[#111215] cursor-pointer">{t('action_save')}</button>
      </form>

      <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3">
        <h2 className="text-sm font-bold">Data Export &amp; Backup</h2>
        <button type="button" onClick={exportJson} className="inline-flex items-center gap-2 rounded-full border border-[#D4AF63] px-5 py-2 text-xs font-semibold text-[#E6C983] cursor-pointer">
          <Download className="h-4 w-4" /> {t('account_export_json')}
        </button>
      </div>

      <div className="rounded-2xl border border-[#B91C1C]/40 bg-[#181A1F] p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#FCA5A5]">{t('account_delete_title')}</h2>
        <p className="text-xs text-[#A4A9B6]">{t('account_delete_warning')}</p>
        <input value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)} placeholder="Type DELETE" className="w-full rounded-xl border border-[#B91C1C]/50 bg-[#111215] px-3 py-2 text-sm" />
        <button type="button" onClick={deleteAllData} className="inline-flex items-center gap-2 rounded-full bg-[#B91C1C] px-5 py-2 text-xs font-bold text-white cursor-pointer">
          <Trash2 className="h-4 w-4" /> {t('account_delete_btn')}
        </button>
      </div>

      <button type="button" onClick={logout} className="inline-flex items-center gap-2 rounded-full border border-[#2D313B] px-5 py-2.5 text-xs font-semibold text-[#FCA5A5] cursor-pointer">
        <LogOut className="h-4 w-4" /> {t('action_sign_out')}
      </button>
    </div>
  );
}
