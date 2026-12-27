import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { brandColors, validateEmail } from '@tigomara/shared';
import { supabase } from '@/lib/supabase';
import { useMobile } from '@/lib/AppContext';

export default function ResetPasswordScreen() {
  const { t } = useMobile();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSend() {
    setErr(null);
    const check = validateEmail(email);
    if (!check.ok || !check.value) {
      setErr(t(check.errorCode ?? 'err_email_invalid'));
      return;
    }
    await supabase.auth.resetPasswordForEmail(check.value);
    setSent(true);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('auth_reset_title')}</Text>
      <Text style={styles.sub}>{t('auth_reset_subtitle')}</Text>
      {err ? <Text style={styles.err}>{err}</Text> : null}
      {sent ? (
        <Text style={styles.ok}>{t('auth_reset_sent')}</Text>
      ) : (
        <>
          <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="you@example.com" placeholderTextColor="#6B707C" style={styles.input} />
          <Pressable onPress={onSend} style={styles.btn}>
            <Text style={styles.btnText}>{t('auth_send_reset')}</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: brandColors.obsidian, padding: 24, gap: 12 },
  title: { fontSize: 22, fontWeight: '700', color: brandColors.ivory },
  sub: { fontSize: 13, color: '#A4A9B6' },
  err: { backgroundColor: '#450A0A', color: '#FCA5A5', padding: 12, borderRadius: 12, fontSize: 13 },
  ok: { backgroundColor: '#052E16', color: '#86EFAC', padding: 12, borderRadius: 12, fontSize: 13 },
  input: {
    borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidianSoft,
    color: brandColors.ivory, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15,
  },
  btn: { borderRadius: 999, backgroundColor: brandColors.gold, paddingVertical: 14, alignItems: 'center' },
  btnText: { color: brandColors.obsidian, fontSize: 15, fontWeight: '700' },
});
