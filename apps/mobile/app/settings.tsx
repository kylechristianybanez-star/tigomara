import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { brandColors, LANGUAGE_OPTIONS } from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';

export default function SettingsScreen() {
  const { lang, setLanguage, t, isOnline, pendingSyncCount, syncNow } = useMobile();

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: 14, gap: 14 }}>
      <View style={styles.card}>
        <Text style={styles.title}>{t('lang_label')}</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = lang === opt.code;
            return (
              <Pressable
                key={opt.code}
                onPress={() => setLanguage(opt.code)}
                style={[styles.langBtn, active && styles.langBtnActive]}
              >
                <Text style={[styles.langText, active && { color: brandColors.obsidian }]}>
                  {opt.nativeName}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>{t('settings_sync_status')}</Text>
        <Text style={styles.sub}>
          {isOnline ? t('status_online') : t('status_offline')} ·{' '}
          {pendingSyncCount > 0 ? t('status_pending_sync', { count: pendingSyncCount }) : t('status_synced')}
        </Text>
        <Pressable onPress={() => syncNow()} style={styles.cta}>
          <Text style={styles.ctaText}>{t('action_sync_now')}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brandColors.obsidian },
  card: { backgroundColor: brandColors.obsidianSoft, borderRadius: 16, borderWidth: 1, borderColor: brandColors.obsidianBorder, padding: 16, gap: 8 },
  title: { color: brandColors.goldHighlight, fontSize: 15, fontWeight: '700' },
  sub: { color: '#C8CCD6', fontSize: 13 },
  langBtn: { flex: 1, borderRadius: 12, borderWidth: 1, borderColor: brandColors.obsidianBorder, paddingVertical: 12, alignItems: 'center', backgroundColor: brandColors.obsidian },
  langBtnActive: { backgroundColor: brandColors.gold, borderColor: brandColors.gold },
  langText: { color: brandColors.ivory, fontWeight: '700', fontSize: 13 },
  cta: { backgroundColor: brandColors.gold, borderRadius: 99, paddingVertical: 12, alignItems: 'center', marginTop: 6 },
  ctaText: { color: brandColors.obsidian, fontWeight: '700', fontSize: 13 },
});
