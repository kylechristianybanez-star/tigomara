import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { addDaysIso, brandColors, extractDateIso, formatCurrencyPHP, getLocalDateIso, translateCategoryName } from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';

export default function ReportsScreen() {
  const { lang, t, categories, transactions } = useMobile();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');
  const todayIso = getLocalDateIso();
  const catMap = new Map(categories.map((c) => [c.id, c]));

  const filtered = useMemo(() => {
    const start =
      period === 'daily' ? todayIso :
      period === 'weekly' ? addDaysIso(todayIso, -6) :
      period === 'monthly' ? `${todayIso.slice(0, 7)}-01` : `${todayIso.slice(0, 4)}-01-01`;
    return transactions.filter((x) => x.status === 'confirmed' && extractDateIso(x.occurred_at) >= start && extractDateIso(x.occurred_at) <= todayIso);
  }, [transactions, period, todayIso]);

  const income = filtered.filter((x) => x.kind === 'income').reduce((a, b) => a + b.amount, 0);
  const expense = filtered.filter((x) => x.kind === 'expense').reduce((a, b) => a + b.amount, 0);

  const byCat = useMemo(() => {
    const m = new Map<string, number>();
    for (const tx of filtered) {
      if (tx.kind !== 'expense') continue;
      const c = tx.category_id ? catMap.get(tx.category_id) : null;
      const label = c ? translateCategoryName(c, lang) : t('cat_others');
      m.set(label, (m.get(label) ?? 0) + tx.amount);
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered, lang]);

  async function sharePdf() {
    try {
      const rows = byCat.map(([l, a]) => `<tr><td>${l}</td><td style="text-align:right">₱${a.toFixed(2)}</td></tr>`).join('');
      const html = `<html><body style="font-family:sans-serif;padding:24px"><h1>Tigomara Report (${period})</h1><p>Income: ₱${income.toFixed(2)} | Expenses: ₱${expense.toFixed(2)}</p><table style="width:100%;border-collapse:collapse">${rows}</table></body></html>`;
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri);
    } catch (e) {
      Alert.alert(e instanceof Error ? e.message : t('err_generic'));
    }
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: 14, gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
        {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((p) => (
          <Pressable key={p} onPress={() => setPeriod(p)} style={[styles.chip, period === p && styles.chipActive]}>
            <Text style={[styles.chipText, period === p && { color: brandColors.obsidian }]}>{t(`rep_${p}`)}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.kpiRow}>
        <View style={styles.card}><Text style={styles.sub}>{t('tx_income')}</Text><Text style={[styles.amt, { color: '#4ADE80' }]}>{formatCurrencyPHP(income, lang)}</Text></View>
        <View style={styles.card}><Text style={styles.sub}>{t('tx_expenses')}</Text><Text style={[styles.amt, { color: '#F87171' }]}>{formatCurrencyPHP(expense, lang)}</Text></View>
      </View>

      <Pressable onPress={sharePdf} style={styles.cta}>
        <Text style={styles.ctaText}>{t('action_export_pdf')}</Text>
      </Pressable>

      <Text style={styles.section}>{t('rep_category_totals')}</Text>
      {byCat.length === 0 ? <Text style={styles.sub}>{t('rep_no_data')}</Text> : byCat.map(([label, amt]) => (
        <View key={label} style={styles.catRow}>
          <Text style={{ color: brandColors.ivory, fontSize: 13 }}>{label}</Text>
          <Text style={{ color: brandColors.goldHighlight, fontWeight: '700' }}>{formatCurrencyPHP(amt, lang)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brandColors.obsidian },
  chip: { borderRadius: 99, borderWidth: 1, borderColor: brandColors.obsidianBorder, paddingHorizontal: 12, paddingVertical: 6 },
  chipActive: { backgroundColor: brandColors.gold, borderColor: brandColors.gold },
  chipText: { fontSize: 12, fontWeight: '600', color: '#A4A9B6' },
  kpiRow: { flexDirection: 'row', gap: 10 },
  card: { flex: 1, backgroundColor: brandColors.obsidianSoft, borderRadius: 16, borderWidth: 1, borderColor: brandColors.obsidianBorder, padding: 14 },
  sub: { fontSize: 12, color: '#A4A9B6' },
  amt: { fontSize: 18, fontWeight: '800', marginTop: 4 },
  cta: { backgroundColor: brandColors.gold, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  ctaText: { color: brandColors.obsidian, fontWeight: '700', fontSize: 13 },
  section: { color: brandColors.ivory, fontSize: 15, fontWeight: '700' },
  catRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#23262F' },
});
