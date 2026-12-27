import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { brandColors, formatDateLocalized } from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';
import { requestNotificationPermission } from '@/lib/notifications';
import { supabase } from '@/lib/supabase';

export default function NotificationsScreen() {
  const { lang, t, userId, notifications, refresh } = useMobile();
  const [perm, setPerm] = useState<'unknown' | 'granted' | 'denied'>('unknown');

  async function enable() {
    const res = await requestNotificationPermission();
    setPerm(res);
  }

  async function markAllRead() {
    if (!userId) return;
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId).eq('is_read', false);
    await refresh();
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: 14, gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Pressable onPress={enable} style={[styles.cta, { flex: 1 }]}>
          <Text style={styles.ctaText}>{t('notif_enable')}</Text>
        </Pressable>
        <Pressable onPress={markAllRead} style={[styles.outlineBtn, { flex: 1 }]}>
          <Text style={styles.outlineText}>{t('notif_mark_read')}</Text>
        </Pressable>
      </View>
      {perm === 'denied' ? <Text style={styles.warn}>{t('notif_denied')}</Text> : null}
      {notifications.length === 0 ? <Text style={styles.note}>{t('notif_empty')}</Text> : notifications.map((n) => (
        <View key={n.id} style={[styles.card, n.is_read && { opacity: 0.6 }]}>
          <Text style={styles.title}>{n.title}</Text>
          <Text style={styles.body}>{n.body}</Text>
          <Text style={styles.note}>{formatDateLocalized(n.created_at, lang)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brandColors.obsidian },
  cta: { backgroundColor: brandColors.gold, borderRadius: 99, paddingVertical: 11, alignItems: 'center' },
  ctaText: { color: brandColors.obsidian, fontWeight: '700', fontSize: 12 },
  outlineBtn: { borderWidth: 1, borderColor: brandColors.obsidianBorder, borderRadius: 99, paddingVertical: 11, alignItems: 'center' },
  outlineText: { color: brandColors.ivory, fontWeight: '600', fontSize: 12 },
  warn: { color: '#FBBF24', backgroundColor: '#451A03', padding: 10, borderRadius: 10, fontSize: 12 },
  note: { color: '#8F96A6', fontSize: 11 },
  card: { backgroundColor: brandColors.obsidianSoft, borderRadius: 14, padding: 14, gap: 4 },
  title: { color: brandColors.ivory, fontSize: 14, fontWeight: '700' },
  body: { color: '#C8CCD6', fontSize: 12 },
});
