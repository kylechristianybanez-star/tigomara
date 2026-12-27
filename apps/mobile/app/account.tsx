import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { brandColors } from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';
import { supabase } from '@/lib/supabase';

export default function AccountScreen() {
  const router = useRouter();
  const { t, email, userId, profile, refresh } = useMobile();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [delText, setDelText] = useState('');

  async function saveProfile() {
    if (!userId) return;
    const { error } = await supabase.from('user_profiles').update({ full_name: fullName.trim() }).eq('user_id', userId);
    Alert.alert(error ? error.message : 'Profile updated.');
    await refresh();
  }

  async function exportBackup() {
    const { data, error } = await supabase.rpc('export_user_financial_data');
    if (error || !data) {
      Alert.alert(error?.message ?? t('err_generic'));
      return;
    }
    const backupFile = new File(Paths.document, 'tigomara-backup.json');
    backupFile.write(JSON.stringify(data, null, 2));
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(backupFile.uri);
  }

  async function deleteData() {
    if (delText !== 'DELETE') {
      Alert.alert('Type DELETE to confirm.');
      return;
    }
    const { error } = await supabase.rpc('delete_my_account_data');
    if (error) {
      Alert.alert(error.message);
      return;
    }
    await supabase.auth.signOut();
    router.replace('/(auth)/login');
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.replace('/(auth)/login');
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: 14, gap: 14 }}>
      <View style={styles.card}>
        <Text style={styles.title}>{t('account_profile')}</Text>
        <Text style={styles.sub}>{email}</Text>
        <TextInput value={fullName} onChangeText={setFullName} placeholder={t('auth_full_name')} placeholderTextColor="#6B707C" style={styles.input} />
        <Pressable onPress={saveProfile} style={styles.cta}><Text style={styles.ctaText}>{t('action_save')}</Text></Pressable>
      </View>

      <View style={styles.card}>
        <Pressable onPress={exportBackup} style={styles.outlineBtn}>
          <Text style={styles.outlineText}>{t('account_export_json')}</Text>
        </Pressable>
      </View>

      <View style={[styles.card, { borderColor: '#7F1D1D' }]}>
        <Text style={[styles.title, { color: '#FCA5A5' }]}>{t('account_delete_title')}</Text>
        <Text style={styles.sub}>{t('account_delete_warning')}</Text>
        <TextInput value={delText} onChangeText={setDelText} placeholder="DELETE" placeholderTextColor="#6B707C" style={styles.input} />
        <Pressable onPress={deleteData} style={styles.delBtn}><Text style={styles.delText}>{t('account_delete_btn')}</Text></Pressable>
      </View>

      <Pressable onPress={signOut} style={styles.outlineBtn}>
        <Text style={[styles.outlineText, { color: '#FCA5A5' }]}>{t('action_sign_out')}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brandColors.obsidian },
  card: { backgroundColor: brandColors.obsidianSoft, borderRadius: 16, borderWidth: 1, borderColor: brandColors.obsidianBorder, padding: 16, gap: 10 },
  title: { color: brandColors.goldHighlight, fontSize: 15, fontWeight: '700' },
  sub: { color: '#A4A9B6', fontSize: 12 },
  input: { borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidian, color: brandColors.ivory, borderRadius: 12, padding: 12, fontSize: 14 },
  cta: { backgroundColor: brandColors.gold, borderRadius: 99, paddingVertical: 12, alignItems: 'center' },
  ctaText: { color: brandColors.obsidian, fontWeight: '700', fontSize: 13 },
  outlineBtn: { borderWidth: 1, borderColor: brandColors.obsidianBorder, borderRadius: 99, paddingVertical: 12, alignItems: 'center' },
  outlineText: { color: brandColors.goldHighlight, fontWeight: '700', fontSize: 13 },
  delBtn: { backgroundColor: '#B91C1C', borderRadius: 99, paddingVertical: 12, alignItems: 'center' },
  delText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});
