'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Delete, History } from 'lucide-react';
import { evaluateExpression, formatCurrencyPHP } from '@tigomara/shared';
import { useFinance } from '@/lib/financeData';
import { useLanguage } from '@/components/LanguageProvider';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

const KEYS = [
  ['AC', '(', ')', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '%', '='],
];

export default function CalculatorPage() {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const { userId, calcHistory, refresh } = useFinance();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [expr, setExpr] = useState('');
  const [result, setResult] = useState<number | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  async function onPress(key: string) {
    setErrMsg(null);
    if (key === 'AC') {
      setExpr('');
      setResult(null);
      return;
    }
    if (key === '=') {
      const res = evaluateExpression(expr);
      if (!res.ok || res.value === undefined) {
        setErrMsg(t(`calc_err_${res.errorCode?.replace('calc_', '')}` as string) || t('calc_err_invalid'));
        return;
      }
      setResult(res.value);
      if (userId) {
        await supabase.from('calculation_history').insert({
          user_id: userId,
          expression: expr,
          result: res.value,
        });
        refresh().catch(() => undefined);
      }
      return;
    }
    setExpr((prev) => `${prev}${key}`);
  }

  function handoff(target: 'expense' | 'income' | 'savings' | 'opening_balance' | 'adjustment' | 'transfer') {
    const val = result !== null ? Math.abs(Math.round(result * 100) / 100) : evaluateExpression(expr).value;
    if (val === undefined || !Number.isFinite(val)) return;
    const amt = val.toFixed(2);
    switch (target) {
      case 'expense':
        router.push(`/app/transactions?new=expense&amount=${amt}`);
        break;
      case 'income':
        router.push(`/app/transactions?new=income&amount=${amt}`);
        break;
      case 'savings':
        router.push(`/app/savings?amount=${amt}`);
        break;
      case 'opening_balance':
        router.push(`/app/wallets?new=1&opening=${amt}`);
        break;
      case 'adjustment':
        router.push(`/app/wallets?tab=adjust&amount=${amt}`);
        break;
      case 'transfer':
        router.push(`/app/wallets?tab=transfer&amount=${amt}`);
        break;
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('calc_title')}</h1>
        <p className="text-xs text-[#A4A9B6]">{t('calc_history_note')}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-3xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-4">
          {/* Display */}
          <div className="rounded-2xl border border-[#2D313B] bg-[#111215] p-4 text-right min-h-[104px] flex flex-col justify-between">
            <input
              type="text"
              value={expr}
              onChange={(e) => {
                setExpr(e.target.value);
                setErrMsg(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onPress('=');
                }
              }}
              placeholder="0"
              aria-label="Calculator expression"
              className="w-full bg-transparent text-right text-lg text-[#B9BEC9] focus:outline-none"
            />
            <div className="text-3xl font-bold text-[#E6C983] break-all">
              {errMsg ? <span className="text-sm text-[#F87171]">{errMsg}</span> : result !== null ? formatCurrencyPHP(result, lang) : t('calc_empty')}
            </div>
          </div>

          {/* Backspace row */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setExpr((p) => p.slice(0, -1))}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2D313B] px-3 py-1.5 text-xs text-[#A4A9B6] hover:text-[#FAF8F4] cursor-pointer"
            >
              <Delete className="h-3.5 w-3.5" /> Backspace
            </button>
          </div>

          {/* Keypad */}
          <div className="grid grid-cols-4 gap-2.5">
            {KEYS.flat().map((k) => {
              const isOp = ['÷', '×', '−', '+', '='].includes(k);
              const isAc = k === 'AC';
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => onPress(k)}
                  className={`rounded-2xl py-4 text-lg font-semibold transition cursor-pointer active:scale-95 ${
                    k === '='
                      ? 'bg-gradient-to-r from-[#D4AF63] to-[#E6C983] text-[#111215]'
                      : isOp
                      ? 'bg-[#252933] text-[#E6C983]'
                      : isAc
                      ? 'bg-[#B91C1C]/20 text-[#FCA5A5]'
                      : 'bg-[#111215] border border-[#2D313B] text-[#FAF8F4] hover:border-[#8C6A3E]'
                  }`}
                >
                  {k}
                </button>
              );
            })}
          </div>

          {/* Financial Handoff Actions */}
          <div className="pt-2 space-y-2">
            <div className="text-xs font-semibold text-[#A4A9B6]">{t('calc_use_as')}</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { key: 'expense', label: t('calc_use_expense') },
                { key: 'income', label: t('calc_use_income') },
                { key: 'savings', label: t('calc_use_savings') },
                { key: 'opening_balance', label: t('calc_use_opening') },
                { key: 'adjustment', label: t('calc_use_adjustment') },
                { key: 'transfer', label: t('calc_use_transfer') },
              ].map((h) => (
                <button
                  key={h.key}
                  type="button"
                  disabled={result === null && !expr.trim()}
                  onClick={() => handoff(h.key as 'expense' | 'income' | 'savings' | 'opening_balance' | 'adjustment' | 'transfer')}
                  className="rounded-xl border border-[#2D313B] bg-[#111215] px-2.5 py-2 text-[11px] font-medium text-[#FAF8F4] hover:border-[#D4AF63] disabled:opacity-40 cursor-pointer"
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Calculation History */}
        <div className="lg:col-span-5 rounded-3xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#D4AF63]" />
            <h2 className="text-sm font-semibold">{t('calc_history')}</h2>
          </div>
          {calcHistory.length === 0 ? (
            <p className="text-xs text-[#8F96A6]">—</p>
          ) : (
            <div className="divide-y divide-[#2D313B]/60 max-h-[460px] overflow-y-auto">
              {calcHistory.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setExpr(item.expression);
                    setResult(item.result);
                  }}
                  className="w-full py-2.5 text-left hover:bg-[#1F222A]/60 px-2 rounded-lg cursor-pointer"
                >
                  <div className="text-xs text-[#A4A9B6]">{item.expression}</div>
                  <div className="text-sm font-bold text-[#E6C983]">{formatCurrencyPHP(item.result, lang)}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
