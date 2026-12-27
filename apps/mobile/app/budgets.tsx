import React, { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { brandColors, computeBudgetStatus, formatCurrencyPHP, getLocalYearMonth, validateAmount } from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';
import { supabase } from '@/lib/supabase';

export default function BudgetsScreen() {
  const { lang, t, userId, budgets, transactions, refresh } = useMobile();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [limit, setLimit] = useState('');

  async function saveBudget() {
    if (!userId) return;
    const chk = validateAmount(limit);
    if (!chk.ok || chk.value === undefined) {
      Alert.alert(t(chk.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const { error } = await supabase.from('budgets').insert({
      user_id: userId,
      name: name.trim() || t('budget_overall'),
      period: 'monthly',
      amount: chk.value,
      year_month: getLocalYearMonth(),
      is_active: true,
    });
    if (error) Alert.alert(error.message);
    else {
      setShowAdd(false);
      setName('');
      setLimit('');
      await refresh();
    }
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: 14, gap: 12 }}>
      <Text style={styles.note}>{t('budget_rule_note')}</Text>
      <Pressable onPress={() => setShowAdd(true)} style={styles.cta}>
        <Text style={styles.ctaText}>+ {t('budget_add')}</Text>
      </Pressable>
      {budgets.length === 0 ? <Text style={styles.note}>{t('budget_empty')}</Text> : null}
      {budgets.map((b) => {
        const st = computeBudgetStatus(b, transactions);
        const col = st.warningLevel === 'exceeded' ? '#EF4444' : st.warningLevel === 'reached_100' ? '#F97316' : st.warningLevel === 'warning_80' ? '#FBBF24' : '#4ADE80';
        return (
          <View key={b.id} style={styles.card}>
            <Text style={styles.title}>{b.name} ({b.year_month})</Text>
            <View style={styles.track}><View style={[styles.fill, { width: `${Math.min(100, st.percentUsed)}%`, backgroundColor: col }]} /></View>
            <Text style={styles.sub}>
              {t('budget_used')}: {formatCurrencyPHP(st.spent, lang)} / {formatCurrencyPHP(st.limit, lang)} ({st.percentUsed}%)
            </Text>
            {st.warningLevel !== 'ok' ? (
              <Text style={styles.warn}>
                {t(st.warningLevel === 'exceeded' ? 'budget_warn_exceeded' : st.warningLevel === 'reached_100' ? 'budget_warn_100' : 'budget_warn_80')}
              </Text>
            ) : null}
          </View>
        );
      })}

      <Modal visible={showAdd} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t('budget_add')}</Text>
            <TextInput value={name} onChangeText={setName} placeholder={t('budget_name')} placeholderTextColor="#6B707C" style={styles.input} />
            <TextInput value={limit} onChangeText={setLimit} keyboardType="decimal-pad" placeholder={t('budget_limit')} placeholderTextColor="#6B707C" style={styles.input} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable onPress={() => setShowAdd(false)} style={styles.cancelBtn}><Text style={{ color: brandColors.ivory }}>{t('action_cancel')}</Text></Pressable>
              <Pressable onPress={saveBudget} style={styles.saveBtn}><Text style={{ color: brandColors.obsidian, fontWeight: '700' }}>{t('action_save')}</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brandColors.obsidian },
  note: { color: '#8F96A6', fontSize: 12 },
  cta: { backgroundColor: brandColors.gold, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  ctaText: { color: brandColors.obsidian, fontWeight: '700', fontSize: 13 },
  card: { backgroundColor: brandColors.obsidianSoft, borderRadius: 16, borderWidth: 1, borderColor: brandColors.obsidianBorder, padding: 14, gap: 6 },
  title: { color: brandColors.ivory, fontSize: 15, fontWeight: '700' },
  sub: { color: '#C8CCD6', fontSize: 12 },
  warn: { color: '#FBBF24', fontSize: 11, fontWeight: '700' },
  track: { height: 10, borderRadius: 99, backgroundColor: brandColors.obsidian, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 99 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: brandColors.obsidianSoft, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 10 },
  modalTitle: { color: brandColors.ivory, fontSize: 18, fontWeight: '700' },
  input: { borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidian, color: brandColors.ivory, borderRadius: 12, padding: 12, fontSize: 14 },
  cancelBtn: { flex: 1, borderWidth: 1, borderColor: brandColors.obsidianBorder, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  saveBtn: { flex: 1, backgroundColor: brandColors.gold, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
});
