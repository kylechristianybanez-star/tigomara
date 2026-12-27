import React, { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import {
  brandColors,
  formatCurrencyPHP,
  getLocalDateIso,
  validateAmount,
  validateBalanceAdjustment,
  validateTransferInput,
  WALLET_TEMPLATES,
  type WalletTemplateKey,
  type WalletType,
} from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';
import { supabase } from '@/lib/supabase';

export default function WalletsScreen() {
  const { lang, t, userId, wallets, portfolio, refresh } = useMobile();
  const params = useLocalSearchParams<{ new?: string; tab?: string; opening?: string; amount?: string }>();
  const [tab, setTab] = useState<'wallets' | 'transfer' | 'adjust'>('wallets');
  const [showAdd, setShowAdd] = useState(false);
  const [tplKey, setTplKey] = useState<WalletTemplateKey>('gcash');
  const [wName, setWName] = useState('GCash');
  const [wType, setWType] = useState<WalletType>('ewallet');
  const [wOpen, setWOpen] = useState('0');
  const [srcId, setSrcId] = useState('');
  const [dstId, setDstId] = useState('');
  const [trAmt, setTrAmt] = useState('');
  const [adjWId, setAdjWId] = useState('');
  const [adjDelta, setAdjDelta] = useState('');
  const [adjReason, setAdjReason] = useState('');

  useEffect(() => {
    if (params.new === '1') {
      if (params.opening) setWOpen(String(params.opening));
      setShowAdd(true);
    } else if (params.tab === 'transfer') {
      setTab('transfer');
      if (params.amount) setTrAmt(String(params.amount));
    } else if (params.tab === 'adjust') {
      setTab('adjust');
      if (params.amount) setAdjDelta(String(params.amount));
    }
  }, [params.new, params.tab, params.opening, params.amount]);

  const activeWallets = wallets.filter((w) => !w.is_archived);

  async function addWallet() {
    if (!userId) return;
    const chk = validateAmount(wOpen || '0', { allowZero: true, allowNegative: false });
    if (!chk.ok || chk.value === undefined) {
      Alert.alert(t(chk.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const tpl = WALLET_TEMPLATES.find((x) => x.key === tplKey);
    const { error } = await supabase.from('wallets').insert({
      user_id: userId,
      name: wName.trim(),
      template_key: tplKey,
      wallet_type: wType,
      opening_balance: chk.value,
      color: tpl?.color ?? brandColors.gold,
      icon: tpl?.icon ?? 'wallet',
      is_default: wallets.length === 0,
    });
    if (error) {
      Alert.alert(error.message);
      return;
    }
    setShowAdd(false);
    await refresh();
  }

  async function doTransfer() {
    const src = wallets.find((w) => w.id === srcId);
    const dst = wallets.find((w) => w.id === dstId);
    const chk = validateTransferInput({
      sourceWalletId: srcId,
      destinationWalletId: dstId,
      amount: trAmt,
      sourceArchived: src?.is_archived,
      destinationArchived: dst?.is_archived,
    });
    if (!chk.ok || !chk.value) {
      Alert.alert(t(chk.errorCode ?? 'err_generic'));
      return;
    }
    const { error } = await supabase.rpc('create_wallet_transfer', {
      p_source_wallet_id: srcId,
      p_destination_wallet_id: dstId,
      p_amount: chk.value.amount,
      p_description: 'Wallet transfer',
      p_occurred_at: `${getLocalDateIso()}T12:00:00+08:00`,
      p_idempotency_key: `mob-tr-${Date.now()}`,
    });
    if (error) Alert.alert(error.message);
    else {
      setTrAmt('');
      Alert.alert('Success', 'Transfer saved. Total balance unchanged.');
      await refresh();
    }
  }

  async function doAdjust() {
    const chk = validateBalanceAdjustment({ amountDelta: adjDelta, reason: adjReason });
    if (!chk.ok || !chk.value || !adjWId) {
      Alert.alert(t(chk.errorCode ?? 'err_wallet_required'));
      return;
    }
    const { error } = await supabase.rpc('record_balance_adjustment', {
      p_wallet_id: adjWId,
      p_amount_delta: chk.value.amountDelta,
      p_reason: chk.value.reason,
      p_idempotency_key: `mob-adj-${Date.now()}`,
    });
    if (error) Alert.alert(error.message);
    else {
      setAdjDelta('');
      setAdjReason('');
      Alert.alert('Saved', 'Balance adjustment recorded.');
      await refresh();
    }
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: 14, gap: 12 }}>
      <Text style={styles.disclaimer}>{t('wallet_manual_disclaimer')}</Text>
      <View style={styles.summary}>
        <Text style={styles.sumLabel}>{t('dash_total_balance')}</Text>
        <Text style={styles.sumAmt}>{formatCurrencyPHP(portfolio.totalBalance, lang)}</Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {(['wallets', 'transfer', 'adjust'] as const).map((k) => (
          <Pressable key={k} onPress={() => setTab(k)} style={[styles.chip, tab === k && styles.chipActive]}>
            <Text style={[styles.chipText, tab === k && { color: brandColors.obsidian }]}>
              {k === 'wallets' ? t('menu_wallets') : k === 'transfer' ? t('qa_transfer') : t('adj_title')}
            </Text>
          </Pressable>
        ))}
      </View>

      {tab === 'wallets' ? (
        <>
          <Pressable onPress={() => setShowAdd(true)} style={styles.cta}>
            <Text style={styles.ctaText}>+ {t('wallet_add')}</Text>
          </Pressable>
          {wallets.length === 0 ? <Text style={styles.muted}>{t('wallet_empty')}</Text> : null}
          {wallets.map((w) => (
            <View key={w.id} style={styles.card}>
              <View style={[styles.dot, { backgroundColor: w.color }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.wName}>{w.name}</Text>
                <Text style={styles.wType}>{t(`wallet_type_${w.wallet_type}`)}</Text>
              </View>
              <Text style={styles.wBal}>{formatCurrencyPHP(portfolio.walletBalances[w.id] ?? w.opening_balance, lang)}</Text>
            </View>
          ))}
        </>
      ) : null}

      {tab === 'transfer' ? (
        <View style={styles.panel}>
          <Text style={styles.muted}>{t('transfer_note')}</Text>
          <Text style={styles.label}>{t('transfer_source')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {activeWallets.map((w) => (
              <Pressable key={w.id} onPress={() => setSrcId(w.id)} style={[styles.chip, srcId === w.id && styles.chipActive]}>
                <Text style={[styles.chipText, srcId === w.id && { color: brandColors.obsidian }]}>{w.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <Text style={styles.label}>{t('transfer_dest')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {activeWallets.map((w) => (
              <Pressable key={w.id} onPress={() => setDstId(w.id)} style={[styles.chip, dstId === w.id && styles.chipActive]}>
                <Text style={[styles.chipText, dstId === w.id && { color: brandColors.obsidian }]}>{w.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <TextInput value={trAmt} onChangeText={setTrAmt} keyboardType="decimal-pad" placeholder={t('tx_amount')} placeholderTextColor="#6B707C" style={styles.input} />
          <Pressable onPress={doTransfer} style={styles.cta}><Text style={styles.ctaText}>{t('action_confirm')}</Text></Pressable>
        </View>
      ) : null}

      {tab === 'adjust' ? (
        <View style={styles.panel}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {wallets.map((w) => (
              <Pressable key={w.id} onPress={() => setAdjWId(w.id)} style={[styles.chip, adjWId === w.id && styles.chipActive]}>
                <Text style={[styles.chipText, adjWId === w.id && { color: brandColors.obsidian }]}>{w.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <TextInput value={adjDelta} onChangeText={setAdjDelta} keyboardType="numbers-and-punctuation" placeholder={t('adj_delta')} placeholderTextColor="#6B707C" style={styles.input} />
          <TextInput value={adjReason} onChangeText={setAdjReason} placeholder={t('adj_reason')} placeholderTextColor="#6B707C" style={styles.input} />
          <Pressable onPress={doAdjust} style={styles.cta}><Text style={styles.ctaText}>{t('action_save')}</Text></Pressable>
        </View>
      ) : null}

      <Modal visible={showAdd} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t('wallet_add')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {WALLET_TEMPLATES.map((tpl) => (
                <Pressable key={tpl.key} onPress={() => { setTplKey(tpl.key); setWName(tpl.label); setWType(tpl.defaultType); }} style={[styles.chip, tplKey === tpl.key && styles.chipActive]}>
                  <Text style={[styles.chipText, tplKey === tpl.key && { color: brandColors.obsidian }]}>{tpl.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <TextInput value={wName} onChangeText={setWName} placeholder={t('wallet_name')} placeholderTextColor="#6B707C" style={styles.input} />
            <TextInput value={wOpen} onChangeText={setWOpen} keyboardType="decimal-pad" placeholder={t('wallet_opening_balance')} placeholderTextColor="#6B707C" style={styles.input} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable onPress={() => setShowAdd(false)} style={styles.cancelBtn}><Text style={{ color: brandColors.ivory }}>{t('action_cancel')}</Text></Pressable>
              <Pressable onPress={addWallet} style={styles.saveBtn}><Text style={{ color: brandColors.obsidian, fontWeight: '700' }}>{t('action_save')}</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brandColors.obsidian },
  disclaimer: { fontSize: 11, color: '#8F96A6', lineHeight: 16 },
  summary: { borderRadius: 16, borderWidth: 1, borderColor: '#5B4624', backgroundColor: brandColors.obsidianSoft, padding: 14 },
  sumLabel: { fontSize: 12, color: brandColors.gold },
  sumAmt: { fontSize: 26, fontWeight: '800', color: brandColors.ivory, marginTop: 4 },
  chip: { borderRadius: 99, borderWidth: 1, borderColor: brandColors.obsidianBorder, paddingHorizontal: 12, paddingVertical: 7 },
  chipActive: { backgroundColor: brandColors.gold, borderColor: brandColors.gold },
  chipText: { fontSize: 12, fontWeight: '600', color: '#A4A9B6' },
  cta: { backgroundColor: brandColors.gold, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  ctaText: { color: brandColors.obsidian, fontWeight: '700', fontSize: 13 },
  muted: { color: '#8F96A6', fontSize: 12 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: brandColors.obsidianSoft, borderRadius: 14, borderWidth: 1, borderColor: brandColors.obsidianBorder, padding: 14 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  wName: { color: brandColors.ivory, fontWeight: '700', fontSize: 14 },
  wType: { color: '#8F96A6', fontSize: 11 },
  wBal: { color: brandColors.ivory, fontWeight: '700', fontSize: 15 },
  panel: { backgroundColor: brandColors.obsidianSoft, borderRadius: 16, padding: 14, gap: 10 },
  label: { color: '#A4A9B6', fontSize: 12, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidian, color: brandColors.ivory, borderRadius: 12, padding: 12, fontSize: 14 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: brandColors.obsidianSoft, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 10 },
  modalTitle: { color: brandColors.ivory, fontSize: 18, fontWeight: '700' },
  cancelBtn: { flex: 1, borderWidth: 1, borderColor: brandColors.obsidianBorder, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  saveBtn: { flex: 1, backgroundColor: brandColors.gold, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
});
