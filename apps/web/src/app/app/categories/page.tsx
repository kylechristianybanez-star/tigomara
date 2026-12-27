'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { translateCategoryName, type CategoryKind } from '@tigomara/shared';
import { useFinance } from '@/lib/financeData';
import { useLanguage } from '@/components/LanguageProvider';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function CategoriesPage() {
  const { lang, t } = useLanguage();
  const { userId, categories, refresh } = useFinance();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [kind, setKind] = useState<CategoryKind>('expense');
  const [name, setName] = useState('');
  const [color, setColor] = useState('#D4AF63');
  const [err, setErr] = useState<string | null>(null);

  async function addCat(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!userId || !name.trim()) return;
    const { error } = await supabase.from('categories').insert({
      user_id: userId,
      name: name.trim(),
      kind,
      color,
      icon: 'tag',
      is_system: false,
    });
    if (error) {
      setErr(error.message);
      return;
    }
    setName('');
    await refresh();
  }

  async function deleteCat(id: string) {
    if (!userId || !window.confirm('Delete this custom category?')) return;
    await supabase.from('categories').delete().eq('id', id).eq('user_id', userId);
    await refresh();
  }

  const list = categories.filter((c) => c.kind === kind && !c.is_archived);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{t('menu_categories')}</h1>

      <div className="inline-flex rounded-full border border-[#2D313B] bg-[#181A1F] p-1">
        {(['expense', 'income'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKind(k)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${kind === k ? 'bg-[#D4AF63] text-[#111215]' : 'text-[#A4A9B6]'}`}
          >
            {k === 'expense' ? t('tx_expenses') : t('tx_income')}
          </button>
        ))}
      </div>

      <form onSubmit={addCat} className="flex flex-wrap gap-2 items-center rounded-2xl border border-[#2D313B] bg-[#181A1F] p-4">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name" className="flex-1 min-w-[180px] rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm" />
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-12 rounded-lg bg-[#111215] border border-[#2D313B]" />
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF63] px-4 py-2 text-xs font-bold text-[#111215] cursor-pointer">
          <Plus className="h-4 w-4" /> {t('action_add')}
        </button>
        {err && <div className="w-full text-xs text-[#FCA5A5]">{err}</div>}
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => (
          <div key={c.id} className="flex items-center justify-between rounded-2xl border border-[#2D313B] bg-[#181A1F] px-4 py-3">
            <span className="flex items-center gap-2.5 text-sm font-medium">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.color }} />
              {translateCategoryName(c, lang)}
            </span>
            {!c.is_system && (
              <button type="button" onClick={() => deleteCat(c.id)} className="text-[#8F96A6] hover:text-[#F87171] cursor-pointer">
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
