import React from 'react';
import { Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  brandColors,
  computeBudgetStatus,
  computeGoalSavedAmount,
  computePaymentReminderStatus,
  formatCurrencyPHP,
  formatDateLocalized,
  getLocalDateIso,
  getLocalYearMonth,
} from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';

export default function HomeDashboard() {
  const router = useRouter();
  const {
    lang,
    t,
    wallets,
    transactions,
    budgets,
    savingsGoals,
    savingsContributions,
    paymentReminders,
    portfolio,
    isOnline,
    pendingSyncCount,
    sessionExpired,
    refresh,
    syncNow,
  } = useMobile();

  const [refreshing, setRefreshing] = React.useState(false);
  const todayIso = getLocalDateIso();
  const currentYm = getLocalYearMonth();
  const activeBudgets = budgets.filter((b) => b.is_active && b.year_month === currentYm);
  const remainingBudget = activeBudgets.reduce((acc, b) => acc + computeBudgetStatus(b, transactions).remaining, 0);
  const walletMap = new Map(Object.entries(portfolio.walletBalances));
  const maxBar = Math.max(1, portfolio.incomeThisMonth, portfolio.expensesThisMonth);

  async function onRefresh() {
    setRefreshing(true);
    await syncNow();
    setRefreshing(false);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={brandColors.gold} />}
      >
        {/* Top Bar */}
        <View style={styles.topRow}>
          <View style={styles.brandRow}>
            <Image source={require('../../assets/icon.png')} style={styles.logo} />
            <View>
              <Text style={styles.brandText}>TIGOMARA</Text>
              <Text style={styles.dateText}>{formatDateLocalized(todayIso, lang, 'monthYear')}</Text>
            </View>
          </View>
          <Pressable onPress={() => syncNow()} style={[styles.syncPill, !isOnline && styles.syncOffline]}>
            <Ionicons name={isOnline ? 'cloud-done' : 'cloud-offline'} size={13} color={isOnline ? '#4ADE80' : '#FBBF24'} />
            <Text style={[styles.syncText, { color: isOnline ? '#4ADE80' : '#FBBF24' }]}>
              {pendingSyncCount > 0 ? t('status_pending_sync', { count: pendingSyncCount }) : isOnline ? t('status_synced') : t('status_offline')}
            </Text>
          </Pressable>
        </View>

        {sessionExpired ? (
          <Pressable onPress={() => router.push('/(auth)/login')} style={styles.warnBanner}>
            <Text style={styles.warnText}>{t('status_session_expired')}</Text>
          </Pressable>
        ) : null}

        {/* Prominent Receipt Scanner CTA */}
        <Pressable onPress={() => router.push('/scanner')} style={styles.scanCta}>
          <Ionicons name="camera" size={20} color={brandColors.obsidian} />
          <Text style={styles.scanCtaText}>{t('qa_scan_receipt')}</Text>
        </Pressable>

        {/* Empty State for New Accounts */}
        {wallets.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>{t('dash_empty_title')}</Text>
            <Text style={styles.emptyBody}>{t('dash_empty_body')}</Text>
            <Pressable onPress={() => router.push('/wallets')} style={styles.emptyBtn}>
              <Text style={styles.emptyBtnText}>{t('wallet_add')}</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Balance Cards */}
        <View style={styles.totalCard}>
          <Text style={styles.cardLabelGold}>{t('dash_total_balance')}</Text>
          <Text style={styles.totalAmount}>{formatCurrencyPHP(portfolio.totalBalance, lang)}</Text>
          <View style={styles.subBalances}>
            <View style={{ flex: 1 }}>
              <Text style={styles.subLabel}>{t('dash_available_balance')}</Text>
              <Text style={styles.subAmount}>{formatCurrencyPHP(portfolio.availableBalance, lang)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.subLabel}>{t('dash_reserved_savings')}</Text>
              <Text style={[styles.subAmount, { color: brandColors.goldHighlight }]}>
                {formatCurrencyPHP(portfolio.reservedSavings, lang)}
              </Text>
            </View>
          </View>
        </View>

        {/* Monthly KPIs */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.subLabel}>{t('dash_income_month')}</Text>
            <Text style={[styles.kpiVal, { color: '#4ADE80' }]}>{formatCurrencyPHP(portfolio.incomeThisMonth, lang)}</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.subLabel}>{t('dash_expenses_month')}</Text>
            <Text style={[styles.kpiVal, { color: '#F87171' }]}>{formatCurrencyPHP(portfolio.expensesThisMonth, lang)}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.subLabel}>{t('dash_remaining_budget')}</Text>
          <Text style={[styles.kpiVal, { color: remainingBudget < 0 ? '#F87171' : brandColors.ivory }]}>
            {activeBudgets.length ? formatCurrencyPHP(remainingBudget, lang) : '—'}
          </Text>
        </View>

        {/* 7 Quick Actions */}
        <Text style={styles.sectionTitle}>{t('dash_quick_actions')}</Text>
        <View style={styles.qaGrid}>
          {[
            { icon: 'arrow-up-circle', color: '#F87171', label: t('qa_add_expense'), route: '/(tabs)/transactions' },
            { icon: 'arrow-down-circle', color: '#4ADE80', label: t('qa_add_income'), route: '/(tabs)/transactions' },
            { icon: 'wallet', color: '#E6C983', label: t('qa_add_savings'), route: '/savings' },
            { icon: 'swap-horizontal', color: '#60A5FA', label: t('qa_transfer'), route: '/wallets' },
            { icon: 'camera', color: '#E6C983', label: t('qa_scan_receipt'), route: '/scanner' },
            { icon: 'calculator', color: '#C084FC', label: t('qa_calculator'), route: '/(tabs)/calculator' },
            { icon: 'notifications', color: '#FBBF24', label: t('qa_add_reminder'), route: '/(tabs)/calendar' },
          ].map((qa) => (
            <Pressable key={qa.label} onPress={() => router.push(qa.route as never)} style={styles.qaBtn}>
              <Ionicons name={qa.icon as keyof typeof Ionicons.glyphMap} size={22} color={qa.color} />
              <Text style={styles.qaLabel} numberOfLines={2}>{qa.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Spending Summary Bars */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{t('dash_spending_summary')}</Text>
          <Text style={styles.barLabel}>{t('tx_income')} · {formatCurrencyPHP(portfolio.incomeThisMonth, lang)}</Text>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${Math.min(100, (portfolio.incomeThisMonth / maxBar) * 100)}%`, backgroundColor: '#4ADE80' }]} />
          </View>
          <Text style={[styles.barLabel, { marginTop: 10 }]}>{t('tx_expenses')} · {formatCurrencyPHP(portfolio.expensesThisMonth, lang)}</Text>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${Math.min(100, (portfolio.expensesThisMonth / maxBar) * 100)}%`, backgroundColor: '#F87171' }]} />
          </View>
        </View>

        {/* Savings Progress */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{t('dash_savings_progress')}</Text>
          {savingsGoals.filter((g) => g.status === 'active').length === 0 ? (
            <Text style={styles.mutedText}>{t('savings_empty')}</Text>
          ) : (
            savingsGoals.filter((g) => g.status === 'active').slice(0, 3).map((g) => {
              const saved = computeGoalSavedAmount(g, savingsContributions, walletMap);
              const pct = g.target_amount > 0 ? Math.min(100, Math.round((saved / g.target_amount) * 100)) : 0;
              return (
                <View key={g.id} style={{ marginTop: 8 }}>
                  <Text style={styles.barLabel}>{g.name} ({pct}%)</Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: brandColors.gold }]} />
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Recent Transactions */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{t('dash_recent_transactions')}</Text>
          {transactions.filter((tx) => tx.status === 'confirmed').length === 0 ? (
            <Text style={styles.mutedText}>{t('dash_no_transactions')}</Text>
          ) : (
            transactions.filter((tx) => tx.status === 'confirmed').slice(0, 5).map((tx) => (
              <View key={tx.id} style={styles.listRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle} numberOfLines={1}>{tx.description}</Text>
                  <Text style={styles.rowSub}>{formatDateLocalized(tx.occurred_at, lang)}</Text>
                </View>
                <Text style={[styles.rowAmt, { color: tx.kind === 'income' ? '#4ADE80' : '#F87171' }]}>
                  {tx.kind === 'income' ? '+' : '−'}{formatCurrencyPHP(tx.amount, lang)}
                </Text>
              </View>
            ))
          )}
        </View>

        {/* Upcoming Payments */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{t('dash_upcoming_payments')}</Text>
          {paymentReminders.filter((r) => r.status === 'upcoming').length === 0 ? (
            <Text style={styles.mutedText}>{t('dash_no_upcoming')}</Text>
          ) : (
            paymentReminders.filter((r) => r.status === 'upcoming').slice(0, 4).map((r) => {
              const st = computePaymentReminderStatus(r, todayIso);
              return (
                <View key={r.id} style={styles.listRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle} numberOfLines={1}>{r.name}</Text>
                    <Text style={styles.rowSub}>{formatDateLocalized(r.due_date, lang)} · {t(`status_${st}`)}</Text>
                  </View>
                  <Text style={styles.rowAmt}>{formatCurrencyPHP(r.amount, lang)}</Text>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: brandColors.obsidian },
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 38, height: 38, borderRadius: 10 },
  brandText: { fontSize: 15, fontWeight: '800', letterSpacing: 2.5, color: brandColors.ivory },
  dateText: { fontSize: 11, color: '#A4A9B6' },
  syncPill: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, backgroundColor: '#052E16', paddingHorizontal: 10, paddingVertical: 5 },
  syncOffline: { backgroundColor: '#451A03' },
  syncText: { fontSize: 11, fontWeight: '600' },
  warnBanner: { backgroundColor: '#451A03', borderRadius: 12, padding: 10 },
  warnText: { color: '#FBBF24', fontSize: 12, fontWeight: '600' },
  scanCta: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: brandColors.gold, borderRadius: 999, paddingVertical: 13,
  },
  scanCtaText: { color: brandColors.obsidian, fontSize: 14, fontWeight: '700' },
  emptyCard: { borderRadius: 18, borderWidth: 1, borderColor: brandColors.bronze, backgroundColor: brandColors.obsidianSoft, padding: 18, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: brandColors.goldHighlight },
  emptyBody: { fontSize: 13, color: '#B9BEC9' },
  emptyBtn: { alignSelf: 'flex-start', backgroundColor: brandColors.gold, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8, marginTop: 4 },
  emptyBtnText: { color: brandColors.obsidian, fontWeight: '700', fontSize: 12 },
  totalCard: { borderRadius: 20, borderWidth: 1, borderColor: '#5B4624', backgroundColor: '#1B1D24', padding: 18 },
  cardLabelGold: { fontSize: 12, fontWeight: '600', color: brandColors.gold },
  totalAmount: { fontSize: 32, fontWeight: '800', color: brandColors.ivory, marginTop: 4 },
  subBalances: { flexDirection: 'row', gap: 12, marginTop: 14, borderTopWidth: 1, borderTopColor: brandColors.obsidianBorder, paddingTop: 12 },
  subLabel: { fontSize: 11, color: '#A4A9B6' },
  subAmount: { fontSize: 16, fontWeight: '700', color: brandColors.ivory, marginTop: 2 },
  kpiRow: { flexDirection: 'row', gap: 12 },
  kpiCard: { flex: 1, borderRadius: 16, borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidianSoft, padding: 14 },
  kpiVal: { fontSize: 18, fontWeight: '700', marginTop: 4 },
  card: { borderRadius: 16, borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidianSoft, padding: 14 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: brandColors.ivory, marginBottom: 6 },
  qaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  qaBtn: {
    width: '31%', minHeight: 72, borderRadius: 14, borderWidth: 1, borderColor: brandColors.obsidianBorder,
    backgroundColor: brandColors.obsidianSoft, padding: 10, alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  qaLabel: { fontSize: 11, color: brandColors.ivory, textAlign: 'center', fontWeight: '500' },
  barLabel: { fontSize: 12, color: '#C8CCD6', marginBottom: 4 },
  barTrack: { height: 9, borderRadius: 99, backgroundColor: brandColors.obsidian, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 99 },
  mutedText: { fontSize: 12, color: '#8F96A6' },
  listRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#23262F', gap: 8 },
  rowTitle: { fontSize: 13, fontWeight: '600', color: brandColors.ivory },
  rowSub: { fontSize: 11, color: '#8F96A6', marginTop: 2 },
  rowAmt: { fontSize: 13, fontWeight: '700', color: brandColors.ivory },
});
