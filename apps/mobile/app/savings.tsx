import React, { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { brandColors, computeGoalSavedAmount, formatCurrencyPHP, validateAmount, type SavingsGoal } from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';
import { supabase } from '@/lib/supabase';

export default function SavingsScreen() {
  const { lang, t, userId, savingsGoals, savingsContributions, portfolio, refresh } = useMobile();
  const params = useLocalSearchParams<{ amount?: string }>();
  const [showGoal, setShowGoal] = useState(false);
  const [gName, setGName] = useState('');
  const [gTarget, setGTarget] = useState('');
  const [activeGoal, setActiveGoal] = useState<SavingsGoal | null>(null);
  const [entryType, setEntryType] = useState<'contribution' | 'withdrawal'>('contribution');
  const [amt, setAmt] = useState('');

  useEffect(() => {
    if (params.amount) {
      setAmt(String(params.amount));
    }
  }, [params.amount]);

  const balMap = new Map(Object.entries(portfolio.walletBalances));

  async function saveGoal() {
    if (!userId) return;
    const chk = validateAmount(gTarget);
    if (!chk.ok || chk.value === undefined) {
      Alert.alert(t(chk.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const { error } = await supabase.from('savings_goals').insert({
      user_id: userId,
      name: gName.trim(),
      target_amount: chk.value,
      allocation_mode: 'wallet_allocation',
      status: 'active',
    });
    if (error) Alert.alert(error.message);
    else {
      setShowGoal(false);
      setGName('');
      setGTarget('');
      await refresh();
    }
  }

  async function saveEntry() {
    if (!userId || !activeGoal) return;
    const chk = validateAmount(amt);
    if (!chk.ok || chk.value === undefined) {
      Alert.alert(t(chk.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const { error } = await supabase.from('savings_contributions').insert({
      user_id: userId,
      goal_id: activeGoal.id,
      entry_type: entryType,
      amount: chk.value,
    });
    if (error) Alert.alert(error.message);
    else {
      setActiveGoal(null);
      setAmt('');
      await refresh();
    }
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: 14, gap: 12 }}>
      <Text style={styles.note}>{t('savings_rule_note')}</Text>
      <Pressable onPress={() => setShowGoal(true)} style={styles.cta}>
        <Text style={styles.ctaText}>+ {t('savings_add_goal')}</Text>
      </Pressable>
      {savingsGoals.length === 0 ? <Text style={styles.note}>{t('savings_empty')}</Text> : null}
      {savingsGoals.map((g) => {
        const saved = computeGoalSavedAmount(g, savingsContributions, balMap);
        const pct = g.target_amount > 0 ? Math.min(100, Math.round((saved / g.target_amount) * 100)) : 0;
        return (
          <View key={g.id} style={styles.card}>
            <Text style={styles.title}>{g.name}</Text>
            <Text style={styles.sub}>{formatCurrencyPHP(saved, lang)} / {formatCurrencyPHP(g.target_amount, lang)} ({pct}%)</Text>
            <View style={styles.track}><View style={[styles.fill, { width: `${pct}%` }]} /></View>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <Pressable onPress={() => { setActiveGoal(g); setEntryType('contribution'); }} style={styles.btnSmall}>
                <Text style={styles.btnSmallText}>{t('savings_contribute')}</Text>
              </Pressable>
              <Pressable onPress={() => { setActiveGoal(g); setEntryType('withdrawal'); }} style={styles.btnOutline}>
                <Text style={styles.btnOutlineText}>{t('savings_withdraw')}</Text>
              </Pressable>
            </View>
          </View>
        );
      })}

      <Modal visible={showGoal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t('savings_add_goal')}</Text>
            <TextInput value={gName} onChangeText={setGName} placeholder={t('savings_goal_name')} placeholderTextColor="#6B707C" style={styles.input} />
            <TextInput value={gTarget} onChangeText={setGTarget} keyboardType="decimal-pad" placeholder={t('savings_target_amount')} placeholderTextColor="#6B707C" style={styles.input} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable onPress={() => setShowGoal(false)} style={styles.cancelBtn}><Text style={{ color: brandColors.ivory }}>{t('action_cancel')}</Text></Pressable>
              <Pressable onPress={saveGoal} style={styles.saveBtn}><Text style={{ color: brandColors.obsidian, fontWeight: '700' }}>{t('action_save')}</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={Boolean(activeGoal)} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{entryType === 'contribution' ? t('savings_contribute') : t('savings_withdraw')}</Text>
            <TextInput value={amt} onChangeText={setAmt} keyboardType="decimal-pad" placeholder={t('tx_amount')} placeholderTextColor="#6B707C" style={styles.input} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable onPress={() => setActiveGoal(null)} style={styles.cancelBtn}><Text style={{ color: brandColors.ivory }}>{t('action_cancel')}</Text></Pressable>
              <Pressable onPress={saveEntry} style={styles.saveBtn}><Text style={{ color: brandColors.obsidian, fontWeight: '700' }}>{t('action_confirm')}</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brandColors.obsidian },
  note: { fontSize: 12, color: '#8F96A6' },
  cta: { backgroundColor: brandColors.gold, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  ctaText: { color: brandColors.obsidian, fontWeight: '700', fontSize: 13 },
  card: { backgroundColor: brandColors.obsidianSoft, borderRadius: 16, borderWidth: 1, borderColor: brandColors.obsidianBorder, padding: 14, gap: 6 },
  title: { color: brandColors.ivory, fontSize: 15, fontWeight: '700' },
  sub: { color: brandColors.goldHighlight, fontSize: 12 },
  track: { height: 10, borderRadius: 99, backgroundColor: brandColors.obsidian, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: brandColors.gold, borderRadius: 99 },
  btnSmall: { flex: 1, backgroundColor: brandColors.gold, borderRadius: 99, paddingVertical: 9, alignItems: 'center' },
  btnSmallText: { color: brandColors.obsidian, fontWeight: '700', fontSize: 12 },
  btnOutline: { flex: 1, borderWidth: 1, borderColor: brandColors.obsidianBorder, borderRadius: 99, paddingVertical: 9, alignItems: 'center' },
  btnOutlineText: { color: brandColors.ivory, fontWeight: '600', fontSize: 12 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: brandColors.obsidianSoft, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 10 },
  modalTitle: { color: brandColors.ivory, fontSize: 18, fontWeight: '700' },
  input: { borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidian, color: brandColors.ivory, borderRadius: 12, padding: 12, fontSize: 14 },
  cancelBtn: { flex: 1, borderWidth: 1, borderColor: brandColors.obsidianBorder, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  saveBtn: { flex: 1, backgroundColor: brandColors.gold, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
});
