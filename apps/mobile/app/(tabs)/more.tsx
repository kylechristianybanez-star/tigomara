import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { brandColors } from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';

export default function MoreScreen() {
  const router = useRouter();
  const { t } = useMobile();

  const items = [
    { route: '/wallets', label: t('menu_wallets'), icon: 'wallet' },
    { route: '/savings', label: t('menu_savings'), icon: 'trending-up' },
    { route: '/budgets', label: t('menu_budgets'), icon: 'pie-chart' },
    { route: '/reports', label: t('menu_reports'), icon: 'bar-chart' },
    { route: '/scanner', label: t('menu_scanner'), icon: 'camera' },
    { route: '/categories', label: t('menu_categories'), icon: 'pricetags' },
    { route: '/recurring', label: t('menu_recurring'), icon: 'repeat' },
    { route: '/notifications', label: t('menu_notifications'), icon: 'notifications' },
    { route: '/settings', label: t('menu_settings'), icon: 'settings' },
    { route: '/account', label: t('menu_account'), icon: 'person-circle' },
  ];

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: 14, gap: 10 }}>
      {items.map((item) => (
        <Pressable key={item.route} onPress={() => router.push(item.route as never)} style={styles.row}>
          <View style={styles.iconBox}>
            <Ionicons name={item.icon as keyof typeof Ionicons.glyphMap} size={20} color={brandColors.goldHighlight} />
          </View>
          <Text style={styles.label}>{item.label}</Text>
          <Ionicons name="chevron-forward" size={18} color="#6B707C" />
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brandColors.obsidian },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: brandColors.obsidianSoft, borderWidth: 1, borderColor: brandColors.obsidianBorder,
    borderRadius: 16, padding: 14,
  },
  iconBox: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#252116', alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, color: brandColors.ivory, fontSize: 15, fontWeight: '600' },
});
