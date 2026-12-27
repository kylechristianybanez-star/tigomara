import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, useRouter } from 'expo-router';
import { brandColors, validateEmail, validatePassword } from '@tigomara/shared';
import { supabase } from '@/lib/supabase';
import { useMobile } from '@/lib/AppContext';

export default function RegisterScreen() {
  const router = useRouter();
  const { lang, t } = useMobile();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function onRegister() {
    setError(null);
    setNotice(null);
    const eCheck = validateEmail(email);
    if (!eCheck.ok || !eCheck.value) {
      setError(t(eCheck.errorCode ?? 'err_email_invalid'));
      return;
    }
    const pCheck = validatePassword(password);
    if (!pCheck.ok) {
      setError(t(pCheck.errorCode ?? 'err_password_short'));
      return;
    }
    setBusy(true);
    try {
      const { data, error: authErr } = await supabase.auth.signUp({
        email: eCheck.value,
        password,
        options: { data: { full_name: fullName.trim() } },
      });
      if (authErr) {
        setError(authErr.message);
      } else if (data.session) {
        await supabase.from('user_settings').update({ language: lang, onboarding_completed: true }).eq('user_id', data.session.user.id);
        router.replace('/(tabs)');
      } else {
        setNotice(t('auth_verify_notice'));
      }
    } catch {
      setError(t('err_generic'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>{t('auth_register_title')}</Text>
          <Text style={styles.sub}>{t('auth_register_subtitle')}</Text>
          {error ? <Text style={styles.err}>{error}</Text> : null}
          {notice ? <Text style={styles.ok}>{notice}</Text> : null}

          <View style={styles.form}>
            <Text style={styles.label}>{t('auth_full_name')}</Text>
            <TextInput value={fullName} onChangeText={setFullName} placeholder="Juan Dela Cruz" placeholderTextColor="#6B707C" style={styles.input} />
            <Text style={styles.label}>{t('auth_email')}</Text>
            <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="you@example.com" placeholderTextColor="#6B707C" style={styles.input} />
            <Text style={styles.label}>{t('auth_password')}</Text>
            <TextInput value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="Min. 8 chars, letters & numbers" placeholderTextColor="#6B707C" style={styles.input} />

            <Pressable onPress={onRegister} disabled={busy} style={[styles.btn, busy && { opacity: 0.6 }]}>
              <Text style={styles.btnText}>{busy ? t('status_loading') : t('action_create_account')}</Text>
            </Pressable>
            <View style={styles.footerRow}>
              <Text style={styles.footerText}>{t('auth_have_account')} </Text>
              <Link href="/(auth)/login" style={styles.footerLink}>{t('action_sign_in')}</Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: brandColors.obsidian },
  container: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '700', color: brandColors.ivory },
  sub: { fontSize: 13, color: '#A4A9B6', marginTop: 6, marginBottom: 18 },
  err: { backgroundColor: '#450A0A', color: '#FCA5A5', padding: 12, borderRadius: 12, fontSize: 13, marginBottom: 12 },
  ok: { backgroundColor: '#052E16', color: '#86EFAC', padding: 12, borderRadius: 12, fontSize: 13, marginBottom: 12 },
  form: { gap: 10 },
  label: { color: '#C8CCD6', fontSize: 12, fontWeight: '600', marginTop: 4 },
  input: {
    borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidianSoft,
    color: brandColors.ivory, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15,
  },
  btn: { borderRadius: 999, backgroundColor: brandColors.gold, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
  btnText: { color: brandColors.obsidian, fontSize: 15, fontWeight: '700' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 14 },
  footerText: { color: '#A4A9B6', fontSize: 13 },
  footerLink: { color: brandColors.gold, fontSize: 13, fontWeight: '700' },
});
