import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { brandColors, evaluateExpression, formatCurrencyPHP } from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';
import { supabase } from '@/lib/supabase';

const KEYS = [
  ['AC', '(', ')', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '%', '='],
];

export default function CalculatorScreen() {
  const router = useRouter();
  const { lang, t, userId, calcHistory, refresh } = useMobile();
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function onKey(k: string) {
    setErr(null);
    if (k === 'AC') {
      setExpr('');
      setResult(null);
      return;
    }
    if (k === '=') {
      const res = evaluateExpression(expr);
      if (!res.ok || res.value === undefined) {
        setErr(t(`calc_err_${res.errorCode?.replace('calc_', '')}` as string) || t('calc_err_invalid'));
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
    setExpr((p) => `${p}${k}`);
  }

  function handoff(target: 'expense' | 'income' | 'savings' | 'opening_balance' | 'adjustment' | 'transfer') {
    const val = result !== null ? Math.abs(Math.round(result * 100) / 100) : evaluateExpression(expr).value;
    const amt = val !== undefined && Number.isFinite(val) ? val.toFixed(2) : '';
    const qs = amt ? `&amount=${amt}` : '';
    switch (target) {
      case 'expense':
        router.push(`/(tabs)/transactions?new=expense${qs}` as never);
        break;
      case 'income':
        router.push(`/(tabs)/transactions?new=income${qs}` as never);
        break;
      case 'savings':
        router.push(`/savings${amt ? `?amount=${amt}` : ''}` as never);
        break;
      case 'opening_balance':
        router.push(`/wallets?new=1${amt ? `&opening=${amt}` : ''}` as never);
        break;
      case 'adjustment':
        router.push(`/wallets?tab=adjust${qs}` as never);
        break;
      case 'transfer':
        router.push(`/wallets?tab=transfer${qs}` as never);
        break;
    }
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: 14, gap: 12 }}>
      <Text style={styles.note}>{t('calc_history_note')}</Text>
      <View style={styles.display}>
        <Text style={styles.expr}>{expr || ' '}</Text>
        <Text style={err ? styles.errText : styles.result}>
          {err ?? (result !== null ? formatCurrencyPHP(result, lang) : '0')}
        </Text>
      </View>

      <Pressable onPress={() => setExpr((p) => p.slice(0, -1))} style={styles.backBtn}>
        <Text style={styles.backText}>⌫ Backspace</Text>
      </Pressable>

      <View style={{ gap: 8 }}>
        {KEYS.map((row, ri) => (
          <View key={ri} style={{ flexDirection: 'row', gap: 8 }}>
            {row.map((k) => {
              const isEq = k === '=';
              const isOp = ['÷', '×', '−', '+'].includes(k);
              return (
                <Pressable
                  key={k}
                  onPress={() => onKey(k)}
                  style={[
                    styles.key,
                    isEq && { backgroundColor: brandColors.gold },
                    isOp && { backgroundColor: '#252933' },
                    k === 'AC' && { backgroundColor: '#450A0A' },
                  ]}
                >
                  <Text style={[styles.keyText, isEq && { color: brandColors.obsidian }, isOp && { color: brandColors.goldHighlight }]}>
                    {k}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <Text style={styles.section}>{t('calc_use_as')}</Text>
      <View style={styles.handoffGrid}>
        {[
          { key: 'expense', label: t('calc_use_expense') },
          { key: 'income', label: t('calc_use_income') },
          { key: 'savings', label: t('calc_use_savings') },
          { key: 'opening_balance', label: t('calc_use_opening') },
          { key: 'adjustment', label: t('calc_use_adjustment') },
          { key: 'transfer', label: t('calc_use_transfer') },
        ].map((h) => (
          <Pressable
            key={h.key}
            disabled={result === null && !expr.trim()}
            onPress={() => handoff(h.key as 'expense' | 'income' | 'savings' | 'opening_balance' | 'adjustment' | 'transfer')}
            style={[styles.handoffBtn, result === null && !expr.trim() && { opacity: 0.4 }]}
          >
            <Text style={styles.handoffText}>{h.label}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.section}>{t('calc_history')}</Text>
      {calcHistory.slice(0, 10).map((c) => (
        <Pressable key={c.id} onPress={() => { setExpr(c.expression); setResult(c.result); }} style={styles.histRow}>
          <Text style={styles.histExpr}>{c.expression}</Text>
          <Text style={styles.histVal}>{formatCurrencyPHP(c.result, lang)}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brandColors.obsidian },
  note: { fontSize: 11, color: '#8F96A6' },
  display: { borderRadius: 20, borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidianSoft, padding: 18, alignItems: 'flex-end', minHeight: 110, justifyContent: 'space-between' },
  expr: { fontSize: 18, color: '#A4A9B6' },
  result: { fontSize: 32, fontWeight: '800', color: brandColors.goldHighlight },
  errText: { fontSize: 14, color: '#F87171', fontWeight: '600' },
  backBtn: { alignSelf: 'flex-end', borderWidth: 1, borderColor: brandColors.obsidianBorder, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 },
  backText: { color: '#C8CCD6', fontSize: 12 },
  key: { flex: 1, borderRadius: 16, borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidianSoft, paddingVertical: 16, alignItems: 'center' },
  keyText: { color: brandColors.ivory, fontSize: 20, fontWeight: '700' },
  section: { color: brandColors.ivory, fontSize: 14, fontWeight: '700', marginTop: 8 },
  handoffGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  handoffBtn: { width: '48%', borderRadius: 12, borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidianSoft, padding: 10 },
  handoffText: { color: brandColors.ivory, fontSize: 12, fontWeight: '600', textAlign: 'center' },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#23262F' },
  histExpr: { color: '#A4A9B6', fontSize: 12 },
  histVal: { color: brandColors.goldHighlight, fontSize: 13, fontWeight: '700' },
});
