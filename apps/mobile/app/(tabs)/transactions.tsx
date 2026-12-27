import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  brandColors,
  formatCurrencyPHP,
  formatDateLocalized,
  getLocalDateIso,
  translateCategoryName,
  validateAmount,
  type Transaction,
  type TransactionKind,
} from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';
import { supabase } from '@/lib/supabase';

export default function TransactionsScreen() {
  const { lang, t, userId, wallets, categories, transactions, refresh, offlineWrite } = useMobile();
  const params = useLocalSearchParams<{ new?: string; amount?: string }>();
  const [filter, setFilter] = useState<'all' | 'expense' | 'income'>('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [kind, setKind] = useState<TransactionKind>('expense');
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const [notes, setNotes] = useState('');
  const [walletId, setWalletId] = useState('');
  const [catId, setCatId] = useState('');
  const [date, setDate] = useState(getLocalDateIso());
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (params.new === 'expense' || params.new === 'income') {
      setKind(params.new);
      if (params.amount) setAmount(String(params.amount));
      setModalOpen(true);
    }
  }, [params.new, params.amount]);

  const activeWallets = wallets.filter((w) => !w.is_archived);
  const kindCats = categories.filter((c) => c.kind === kind && !c.is_archived);

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (tx.status === 'reversed') return false;
      if (filter !== 'all' && tx.kind !== filter) return false;
      if (q && !`${tx.description} ${tx.notes ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [transactions, filter, search]);

  async function onSave() {
    setErr(null);
    if (!userId) return;
    const check = validateAmount(amount);
    if (!check.ok || check.value === undefined) {
      setErr(t(check.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const wId = walletId || activeWallets[0]?.id;
    if (!wId) {
      setErr(t('err_wallet_required'));
      return;
    }
    const idem = `mob-tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const res = await offlineWrite({
      operation: 'insert',
      table_name: 'transactions',
      idempotency_key: idem,
      payload: {
        user_id: userId,
        wallet_id: wId,
        category_id: catId || null,
        kind,
        amount: check.value,
        description: desc.trim() || (kind === 'income' ? t('tx_income') : t('tx_expenses')),
        notes: notes.trim() || null,
        occurred_at: `${date}T12:00:00+08:00`,
        status: 'confirmed',
        idempotency_key: idem,
      },
    });
    if (res.error) {
      setErr(res.error);
      return;
    }
    setModalOpen(false);
    setAmount('');
    setDesc('');
    setNotes('');
    if (res.queued) {
      Alert.alert(t('status_offline'), 'Saved locally and queued for sync.');
    }
  }

  function confirmDelete(tx: Transaction) {
    Alert.alert(t('action_delete'), t('tx_delete_confirm'), [
      { text: t('action_cancel'), style: 'cancel' },
      {
        text: t('action_delete'),
        style: 'destructive',
        onPress: async () => {
          await supabase.from('transactions').update({ status: 'reversed' }).eq('id', tx.id);
          await refresh();
        },
      },
    ]);
  }

  const walletMap = new Map(wallets.map((w) => [w.id, w.name]));

  return (
    <View style={styles.root}>
      <View style={styles.topActions}>
        <Pressable onPress={() => { setKind('expense'); setErr(null); setModalOpen(true); }} style={[styles.addBtn, { backgroundColor: '#B91C1C' }]}>
          <Text style={styles.addBtnText}>+ {t('tx_add_expense')}</Text>
        </Pressable>
        <Pressable onPress={() => { setKind('income'); setErr(null); setModalOpen(true); }} style={[styles.addBtn, { backgroundColor: '#15803D' }]}>
          <Text style={styles.addBtnText}>+ {t('tx_add_income')}</Text>
        </Pressable>
      </View>

      <View style={styles.filterRow}>
        {(['all', 'expense', 'income'] as const).map((f) => (
          <Pressable key={f} onPress={() => setFilter(f)} style={[styles.chip, filter === f && styles.chipActive]}>
            <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>
              {f === 'all' ? t('tx_all') : f === 'expense' ? t('tx_expenses') : t('tx_income')}
            </Text>
          </Pressable>
        ))}
      </View>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder={t('tx_search_placeholder')}
        placeholderTextColor="#6B707C"
        style={styles.search}
      />

      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>{t('dash_no_transactions')}</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{item.description}</Text>
              <Text style={styles.rowSub}>{walletMap.get(item.wallet_id) ?? 'Wallet'} · {formatDateLocalized(item.occurred_at, lang)}</Text>
            </View>
            <Text style={[styles.amt, { color: item.kind === 'income' ? '#4ADE80' : '#F87171' }]}>
              {item.kind === 'income' ? '+' : '−'}{formatCurrencyPHP(item.amount, lang)}
            </Text>
            <Pressable onPress={() => confirmDelete(item)} style={{ padding: 6 }}>
              <Ionicons name="trash-outline" size={18} color="#8F96A6" />
            </Pressable>
          </View>
        )}
      />

      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalCard} keyboardShouldPersistTaps="handled">
            <Text style={styles.modalTitle}>{kind === 'income' ? t('tx_add_income') : t('tx_add_expense')}</Text>
            {err ? <Text style={styles.err}>{err}</Text> : null}
            <TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder={t('tx_amount')} placeholderTextColor="#6B707C" style={styles.input} />
            <TextInput value={desc} onChangeText={setDesc} placeholder={t('tx_description')} placeholderTextColor="#6B707C" style={styles.input} />
            <TextInput value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" placeholderTextColor="#6B707C" style={styles.input} />
            <TextInput value={notes} onChangeText={setNotes} placeholder={t('tx_notes')} placeholderTextColor="#6B707C" style={styles.input} />

            <Text style={styles.label}>{t('tx_wallet')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {activeWallets.map((w) => (
                <Pressable key={w.id} onPress={() => setWalletId(w.id)} style={[styles.chip, (walletId || activeWallets[0]?.id) === w.id && styles.chipActive]}>
                  <Text style={[styles.chipText, (walletId || activeWallets[0]?.id) === w.id && styles.chipTextActive]}>{w.name}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text style={styles.label}>{kind === 'income' ? t('tx_source') : t('tx_category')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {kindCats.map((c) => (
                <Pressable key={c.id} onPress={() => setCatId(c.id)} style={[styles.chip, catId === c.id && styles.chipActive]}>
                  <Text style={[styles.chipText, catId === c.id && styles.chipTextActive]}>{translateCategoryName(c, lang)}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.modalBtns}>
              <Pressable onPress={() => setModalOpen(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>{t('action_cancel')}</Text>
              </Pressable>
              <Pressable onPress={onSave} style={styles.saveBtn}>
                <Text style={styles.saveText}>{t('action_save')}</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brandColors.obsidian, padding: 14, gap: 10 },
  topActions: { flexDirection: 'row', gap: 10 },
  addBtn: { flex: 1, borderRadius: 999, paddingVertical: 11, alignItems: 'center' },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  filterRow: { flexDirection: 'row', gap: 8 },
  chip: { borderRadius: 999, borderWidth: 1, borderColor: brandColors.obsidianBorder, paddingHorizontal: 14, paddingVertical: 6 },
  chipActive: { backgroundColor: brandColors.gold, borderColor: brandColors.gold },
  chipText: { color: '#A4A9B6', fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: brandColors.obsidian },
  search: { borderRadius: 999, borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidianSoft, color: brandColors.ivory, paddingHorizontal: 14, paddingVertical: 9, fontSize: 13 },
  empty: { color: '#8F96A6', textAlign: 'center', marginTop: 40 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: brandColors.obsidianSoft, borderRadius: 14, padding: 12, marginBottom: 8, gap: 8 },
  rowTitle: { color: brandColors.ivory, fontSize: 14, fontWeight: '600' },
  rowSub: { color: '#8F96A6', fontSize: 11, marginTop: 2 },
  amt: { fontSize: 14, fontWeight: '700' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: brandColors.obsidianSoft, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 10 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: brandColors.ivory },
  err: { color: '#FCA5A5', backgroundColor: '#450A0A', padding: 10, borderRadius: 10, fontSize: 12 },
  label: { color: '#A4A9B6', fontSize: 12, fontWeight: '600', marginTop: 4 },
  input: { borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidian, color: brandColors.ivory, borderRadius: 12, padding: 12, fontSize: 14 },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 12 },
  cancelBtn: { flex: 1, borderWidth: 1, borderColor: brandColors.obsidianBorder, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  cancelText: { color: brandColors.ivory, fontWeight: '600' },
  saveBtn: { flex: 1, backgroundColor: brandColors.gold, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  saveText: { color: brandColors.obsidian, fontWeight: '700' },
});
