import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { brandColors, formatCurrencyPHP, formatDateLocalized, getLocalDateIso, validateAmount, type RecurrenceFrequency } from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';
import { supabase } from '@/lib/supabase';

export default function RecurringScreen() {
  const { lang, t, userId, recurringSchedules, refresh } = useMobile();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [freq, setFreq] = useState<RecurrenceFrequency>('monthly');

  async function addSchedule() {
    if (!userId) return;
    const chk = validateAmount(amount);
    if (!chk.ok || chk.value === undefined) {
      Alert.alert(t(chk.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const today = getLocalDateIso();
    const { error } = await supabase.from('recurring_schedules').insert({
      user_id: userId,
      title: title.trim(),
      schedule_kind: 'expense',
      amount: chk.value,
      frequency: freq,
      start_date: today,
      next_due_date: today,
      anchor_day: Number(today.slice(8, 10)) || 1,
      is_active: true,
    });
    if (error) Alert.alert(error.message);
    else {
      setTitle('');
      setAmount('');
      await refresh();
    }
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: 14, gap: 12 }}>
      <Text style={styles.note}>{t('rec_rule_note')}</Text>
      <TextInput value={title} onChangeText={setTitle} placeholder="Schedule title" placeholderTextColor="#6B707C" style={styles.input} />
      <TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder={t('tx_amount')} placeholderTextColor="#6B707C" style={styles.input} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {(['daily', 'weekly', 'monthly', 'quarterly', 'yearly'] as const).map((f) => (
          <Pressable key={f} onPress={() => setFreq(f)} style={[styles.chip, freq === f && styles.chipActive]}>
            <Text style={[styles.chipText, freq === f && { color: brandColors.obsidian }]}>{t(`rec_${f}`)}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <Pressable onPress={addSchedule} style={styles.cta}><Text style={styles.ctaText}>+ {t('rec_add')}</Text></Pressable>

      {recurringSchedules.length === 0 ? <Text style={styles.note}>{t('rec_empty')}</Text> : recurringSchedules.map((r) => (
        <View key={r.id} style={styles.card}>
          <View>
            <Text style={styles.title}>{r.title}</Text>
            <Text style={styles.note}>{t(`rec_${r.frequency}`)} · {formatDateLocalized(r.next_due_date, lang)}</Text>
          </View>
          <Text style={styles.amt}>{formatCurrencyPHP(r.amount, lang)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brandColors.obsidian },
  note: { color: '#8F96A6', fontSize: 12 },
  input: { borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidianSoft, color: brandColors.ivory, borderRadius: 12, padding: 12, fontSize: 14 },
  chip: { borderRadius: 99, borderWidth: 1, borderColor: brandColors.obsidianBorder, paddingHorizontal: 12, paddingVertical: 6 },
  chipActive: { backgroundColor: brandColors.gold, borderColor: brandColors.gold },
  chipText: { fontSize: 12, fontWeight: '600', color: '#A4A9B6' },
  cta: { backgroundColor: brandColors.gold, borderRadius: 99, paddingVertical: 12, alignItems: 'center' },
  ctaText: { color: brandColors.obsidian, fontWeight: '700', fontSize: 13 },
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: brandColors.obsidianSoft, borderRadius: 14, padding: 14 },
  title: { color: brandColors.ivory, fontSize: 14, fontWeight: '700' },
  amt: { color: brandColors.goldHighlight, fontSize: 14, fontWeight: '700' },
});
