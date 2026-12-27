import React, { useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  addDaysIso,
  brandColors,
  computeFinancialForecast,
  computePaymentReminderStatus,
  daysInMonth,
  extractDateIso,
  formatCurrencyPHP,
  formatDateLocalized,
  getLocalDateIso,
  getWeekdayShortNames,
  PAYMENT_TYPES,
  translatePaymentType,
  validateAmount,
  type ExpectedIncome,
  type PaymentReminder,
  type PaymentType,
} from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';
import { supabase } from '@/lib/supabase';
import { requestNotificationPermission, schedulePaymentReminderNotifications } from '@/lib/notifications';

type CalView = 'monthly' | 'weekly' | 'daily' | 'agenda' | 'upcoming';

export default function CalendarScreen() {
  const { lang, t, userId, wallets, transactions, paymentReminders, expectedIncomes, portfolio, refresh } = useMobile();
  const todayIso = getLocalDateIso();
  const activeWallets = wallets.filter((w) => !w.is_archived);

  const [view, setView] = useState<CalView>('monthly');
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [showAdd, setShowAdd] = useState(false);
  const [showAddExp, setShowAddExp] = useState(false);

  // Payment Reminder state
  const [name, setName] = useState('');
  const [pType, setPType] = useState<PaymentType>('electricity');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(todayIso);

  // Expected Income state
  const [expTitle, setExpTitle] = useState('');
  const [expAmt, setExpAmt] = useState('');
  const [expDate, setExpDate] = useState(todayIso);
  const [expWalletId, setExpWalletId] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const [year, month] = selectedDate.slice(0, 7).split('-').map(Number);
  const firstDow = new Date(year, month - 1, 1).getDay();
  const numDays = daysInMonth(year, month);
  const weekdays = getWeekdayShortNames(lang);

  const forecast = useMemo(
    () =>
      computeFinancialForecast({
        availableBalance: portfolio.availableBalance,
        expectedIncomes,
        paymentReminders,
        horizonDays: 30,
        todayIso,
      }),
    [portfolio.availableBalance, expectedIncomes, paymentReminders, todayIso]
  );

  const filteredReminders = useMemo(() => {
    if (view === 'daily') return paymentReminders.filter((r) => r.due_date === selectedDate);
    if (view === 'weekly') {
      const end = addDaysIso(selectedDate, 6);
      return paymentReminders.filter((r) => r.due_date >= selectedDate && r.due_date <= end);
    }
    if (view === 'upcoming') return paymentReminders.filter((r) => r.status === 'upcoming');
    return paymentReminders;
  }, [paymentReminders, view, selectedDate]);

  const filteredExpected = useMemo(() => {
    if (view === 'daily') return expectedIncomes.filter((e) => e.expected_date === selectedDate);
    if (view === 'weekly') {
      const end = addDaysIso(selectedDate, 6);
      return expectedIncomes.filter((e) => e.expected_date >= selectedDate && e.expected_date <= end);
    }
    if (view === 'upcoming') return expectedIncomes.filter((e) => e.status === 'scheduled');
    return expectedIncomes;
  }, [expectedIncomes, view, selectedDate]);

  async function saveReminder() {
    setErr(null);
    if (!userId) return;
    const check = validateAmount(amount);
    if (!check.ok || check.value === undefined) {
      setErr(t(check.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const { data, error } = await supabase
      .from('payment_reminders')
      .insert({
        user_id: userId,
        name: name.trim(),
        payment_type: pType,
        amount: check.value,
        due_date: dueDate,
        reminder_offsets_days: [7, 3, 1, 0],
        status: 'upcoming',
      })
      .select()
      .single();

    if (error) {
      setErr(error.message);
      return;
    }

    const perm = await requestNotificationPermission();
    if (perm === 'granted' && data) {
      await schedulePaymentReminderNotifications(data as PaymentReminder);
    }
    setShowAdd(false);
    setName('');
    setAmount('');
    await refresh();
  }

  async function saveExpectedIncome() {
    setErr(null);
    if (!userId) return;
    const check = validateAmount(expAmt);
    if (!check.ok || check.value === undefined) {
      setErr(t(check.errorCode ?? 'err_amount_invalid'));
      return;
    }
    const { error } = await supabase.from('expected_incomes').insert({
      user_id: userId,
      title: expTitle.trim(),
      amount: check.value,
      expected_date: expDate,
      destination_wallet_id: expWalletId || null,
      status: 'scheduled',
    });
    if (error) {
      setErr(error.message);
      return;
    }
    setShowAddExp(false);
    setExpTitle('');
    setExpAmt('');
    await refresh();
  }

  function markPaid(rem: PaymentReminder) {
    const w = activeWallets[0];
    if (!w) {
      Alert.alert(t('err_wallet_required'));
      return;
    }
    Alert.alert(
      t('cal_mark_paid_title'),
      `${rem.name}\n${formatCurrencyPHP(rem.amount, lang)}\nWallet: ${w.name}`,
      [
        { text: t('action_cancel'), style: 'cancel' },
        {
          text: t('action_confirm'),
          onPress: async () => {
            await supabase.rpc('mark_payment_reminder_paid', {
              p_reminder_id: rem.id,
              p_wallet_id: w.id,
              p_actual_amount: rem.amount,
              p_paid_at: `${todayIso}T12:00:00+08:00`,
              p_idempotency_key: `mob-rem-${rem.id}`,
            });
            await refresh();
          },
        },
      ]
    );
  }

  function confirmExpected(exp: ExpectedIncome) {
    const wId = exp.destination_wallet_id || activeWallets[0]?.id;
    if (!wId) {
      Alert.alert(t('err_wallet_required'));
      return;
    }
    Alert.alert(
      t('action_confirm_received'),
      `${exp.title}\n+${formatCurrencyPHP(exp.amount, lang)}`,
      [
        { text: t('action_cancel'), style: 'cancel' },
        {
          text: t('action_confirm'),
          onPress: async () => {
            await supabase.rpc('confirm_expected_income', {
              p_expected_income_id: exp.id,
              p_wallet_id: wId,
              p_actual_amount: exp.amount,
              p_occurred_at: `${todayIso}T12:00:00+08:00`,
              p_idempotency_key: `mob-exp-${exp.id}`,
            });
            await refresh();
          },
        },
      ]
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: 32 }}>
      <View style={styles.forecastCard}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.forecastTitle}>{t('cal_forecast_title')}</Text>
          <Text style={styles.estBadge}>{t('status_estimate')}</Text>
        </View>
        <Text style={styles.forecastAmt}>{formatCurrencyPHP(forecast.projectedEndBalance, lang)}</Text>
        <Text style={styles.note}>{t('cal_forecast_disclaimer')}</Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable onPress={() => { setErr(null); setShowAdd(true); }} style={[styles.addBtn, { flex: 1 }]}>
          <Text style={styles.addBtnText}>+ {t('cal_add_reminder')}</Text>
        </Pressable>
        <Pressable onPress={() => { setErr(null); setShowAddExp(true); }} style={[styles.expBtn, { flex: 1 }]}>
          <Text style={styles.expBtnText}>+ {t('cal_add_expected_income')}</Text>
        </Pressable>
      </View>

      {/* 5 Calendar View Switcher Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {(['monthly', 'weekly', 'daily', 'agenda', 'upcoming'] as const).map((m) => (
          <Pressable key={m} onPress={() => setView(m)} style={[styles.chip, view === m && styles.chipActive]}>
            <Text style={[styles.chipText, view === m && { color: brandColors.obsidian }]}>
              {t(`cal_view_${m}`)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Monthly Grid */}
      {view === 'monthly' ? (
        <View style={styles.gridCard}>
          <Text style={styles.gridHeader}>
            {formatDateLocalized(`${year}-${String(month).padStart(2, '0')}-01`, lang, 'monthYear')}
          </Text>
          <View style={styles.weekRow}>
            {weekdays.map((wd) => (
              <Text key={wd} style={styles.wdLabel}>{wd}</Text>
            ))}
          </View>
          <View style={styles.daysWrap}>
            {Array.from({ length: firstDow }).map((_, i) => (
              <View key={`b-${i}`} style={styles.dayCell} />
            ))}
            {Array.from({ length: numDays }).map((_, i) => {
              const d = i + 1;
              const iso = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
              const hasRem = paymentReminders.some((r) => r.due_date === iso);
              const hasExp = expectedIncomes.some((e) => e.expected_date === iso);
              const hasTx = transactions.some((tx) => tx.status === 'confirmed' && extractDateIso(tx.occurred_at) === iso);
              const isSel = iso === selectedDate;
              return (
                <Pressable
                  key={iso}
                  onPress={() => setSelectedDate(iso)}
                  style={[styles.dayCell, isSel && styles.daySelected, iso === todayIso && !isSel && styles.dayToday]}
                >
                  <Text style={[styles.dayText, isSel && { color: brandColors.goldHighlight, fontWeight: '800' }]}>{d}</Text>
                  <View style={styles.dotRow}>
                    {hasRem ? <View style={[styles.dot, { backgroundColor: '#FBBF24' }]} /> : null}
                    {hasExp ? <View style={[styles.dot, { backgroundColor: '#4ADE80' }]} /> : null}
                    {hasTx ? <View style={[styles.dot, { backgroundColor: '#60A5FA' }]} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      <Text style={styles.section}>{t('dash_upcoming_payments')}</Text>
      {filteredReminders.length === 0 ? (
        <Text style={styles.note}>{t('dash_no_upcoming')}</Text>
      ) : (
        filteredReminders.map((r) => {
          const st = computePaymentReminderStatus(r, todayIso);
          return (
            <View key={r.id} style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{r.name}</Text>
                <Text style={styles.note}>
                  {translatePaymentType(r.payment_type, lang)} · {formatDateLocalized(r.due_date, lang)} · {t(`status_${st}`)}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <Text style={styles.cardAmt}>{formatCurrencyPHP(r.amount, lang)}</Text>
                {r.status === 'upcoming' ? (
                  <Pressable onPress={() => markPaid(r)} style={styles.paidBtn}>
                    <Text style={styles.paidText}>{t('action_mark_paid')}</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        })
      )}

      <Text style={styles.section}>Expected Income</Text>
      <Text style={styles.note}>{t('cal_expected_income_note')}</Text>
      {filteredExpected.length === 0 ? (
        <Text style={styles.note}>—</Text>
      ) : (
        filteredExpected.map((e) => (
          <View key={e.id} style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{e.title}</Text>
              <Text style={styles.note}>{formatDateLocalized(e.expected_date, lang)} · {t(`status_${e.status}`)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
              <Text style={[styles.cardAmt, { color: '#4ADE80' }]}>+{formatCurrencyPHP(e.amount, lang)}</Text>
              {e.status === 'scheduled' ? (
                <Pressable onPress={() => confirmExpected(e)} style={styles.confirmExpBtn}>
                  <Text style={styles.confirmExpText}>{t('action_confirm_received')}</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        ))
      )}

      {/* Add Payment Reminder Modal */}
      <Modal visible={showAdd} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t('cal_add_reminder')}</Text>
            {err ? <Text style={styles.err}>{err}</Text> : null}
            <TextInput value={name} onChangeText={setName} placeholder={t('cal_payment_name')} placeholderTextColor="#6B707C" style={styles.input} />
            <TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder={t('tx_amount')} placeholderTextColor="#6B707C" style={styles.input} />
            <TextInput value={dueDate} onChangeText={setDueDate} placeholder="YYYY-MM-DD" placeholderTextColor="#6B707C" style={styles.input} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {PAYMENT_TYPES.map((p) => (
                <Pressable key={p.key} onPress={() => setPType(p.key)} style={[styles.chip, pType === p.key && styles.chipActive]}>
                  <Text style={[styles.chipText, pType === p.key && { color: brandColors.obsidian }]}>
                    {translatePaymentType(p.key, lang)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              <Pressable onPress={() => setShowAdd(false)} style={styles.cancelBtn}>
                <Text style={{ color: brandColors.ivory, fontWeight: '600' }}>{t('action_cancel')}</Text>
              </Pressable>
              <Pressable onPress={saveReminder} style={styles.saveBtn}>
                <Text style={{ color: brandColors.obsidian, fontWeight: '700' }}>{t('action_save')}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Expected Income Modal */}
      <Modal visible={showAddExp} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t('cal_add_expected_income')}</Text>
            {err ? <Text style={styles.err}>{err}</Text> : null}
            <TextInput value={expTitle} onChangeText={setExpTitle} placeholder="Salary, Allowance, Freelance..." placeholderTextColor="#6B707C" style={styles.input} />
            <TextInput value={expAmt} onChangeText={setExpAmt} keyboardType="decimal-pad" placeholder={t('tx_amount')} placeholderTextColor="#6B707C" style={styles.input} />
            <TextInput value={expDate} onChangeText={setExpDate} placeholder="YYYY-MM-DD" placeholderTextColor="#6B707C" style={styles.input} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {activeWallets.map((w) => (
                <Pressable key={w.id} onPress={() => setExpWalletId(w.id)} style={[styles.chip, expWalletId === w.id && styles.chipActive]}>
                  <Text style={[styles.chipText, expWalletId === w.id && { color: brandColors.obsidian }]}>{w.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              <Pressable onPress={() => setShowAddExp(false)} style={styles.cancelBtn}>
                <Text style={{ color: brandColors.ivory, fontWeight: '600' }}>{t('action_cancel')}</Text>
              </Pressable>
              <Pressable onPress={saveExpectedIncome} style={[styles.saveBtn, { backgroundColor: '#4ADE80' }]}>
                <Text style={{ color: brandColors.obsidian, fontWeight: '700' }}>{t('action_save')}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brandColors.obsidian },
  forecastCard: { borderRadius: 18, borderWidth: 1, borderColor: '#5B4624', backgroundColor: brandColors.obsidianSoft, padding: 16, gap: 6 },
  forecastTitle: { fontSize: 13, fontWeight: '700', color: brandColors.goldHighlight },
  estBadge: { fontSize: 10, fontWeight: '700', color: '#FBBF24', backgroundColor: '#451A03', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  forecastAmt: { fontSize: 26, fontWeight: '800', color: brandColors.ivory },
  note: { fontSize: 11, color: '#8F96A6' },
  addBtn: { backgroundColor: brandColors.gold, borderRadius: 999, paddingVertical: 11, paddingHorizontal: 10, alignItems: 'center' },
  addBtnText: { color: brandColors.obsidian, fontWeight: '700', fontSize: 11, textAlign: 'center' },
  expBtn: { borderWidth: 1, borderColor: '#4ADE80', borderRadius: 999, paddingVertical: 11, paddingHorizontal: 10, alignItems: 'center' },
  expBtnText: { color: '#4ADE80', fontWeight: '700', fontSize: 11, textAlign: 'center' },
  gridCard: { backgroundColor: brandColors.obsidianSoft, borderRadius: 16, borderWidth: 1, borderColor: brandColors.obsidianBorder, padding: 12 },
  gridHeader: { color: brandColors.ivory, fontSize: 14, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  weekRow: { flexDirection: 'row', marginBottom: 4 },
  wdLabel: { width: '14.28%', textAlign: 'center', color: '#8F96A6', fontSize: 10, fontWeight: '600' },
  daysWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.28%', alignItems: 'center', paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: 'transparent' },
  daySelected: { borderColor: brandColors.gold, backgroundColor: '#252116' },
  dayToday: { borderColor: brandColors.bronze },
  dayText: { color: brandColors.ivory, fontSize: 12 },
  dotRow: { flexDirection: 'row', gap: 2, height: 5, marginTop: 2 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  section: { color: brandColors.ivory, fontSize: 15, fontWeight: '700', marginTop: 6 },
  card: { flexDirection: 'row', backgroundColor: brandColors.obsidianSoft, borderRadius: 14, borderWidth: 1, borderColor: brandColors.obsidianBorder, padding: 14, alignItems: 'center' },
  cardTitle: { color: brandColors.ivory, fontSize: 14, fontWeight: '600' },
  cardAmt: { color: brandColors.ivory, fontSize: 14, fontWeight: '700' },
  paidBtn: { backgroundColor: '#15803D', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5 },
  paidText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  confirmExpBtn: { borderWidth: 1, borderColor: '#4ADE80', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  confirmExpText: { color: '#4ADE80', fontSize: 11, fontWeight: '700' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: brandColors.obsidianSoft, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 10 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: brandColors.ivory },
  err: { color: '#FCA5A5', backgroundColor: '#450A0A', padding: 8, borderRadius: 8, fontSize: 12 },
  input: { borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidian, color: brandColors.ivory, borderRadius: 12, padding: 12, fontSize: 14 },
  chip: { borderRadius: 99, borderWidth: 1, borderColor: brandColors.obsidianBorder, paddingHorizontal: 12, paddingVertical: 6 },
  chipActive: { backgroundColor: brandColors.gold, borderColor: brandColors.gold },
  chipText: { color: '#A4A9B6', fontSize: 11, fontWeight: '600' },
  cancelBtn: { flex: 1, borderWidth: 1, borderColor: brandColors.obsidianBorder, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  saveBtn: { flex: 1, backgroundColor: brandColors.gold, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
});
