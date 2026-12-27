import React, { useState } from 'react';
import {
  Image,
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
import { brandColors, LANGUAGE_OPTIONS, validateEmail } from '@tigomara/shared';
import { supabase } from '@/lib/supabase';
import { useMobile } from '@/lib/AppContext';

export default function LoginScreen() {
  const router = useRouter();
  const { lang, setLanguage, t } = useMobile();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onLogin() {
    setError(null);
    const eCheck = validateEmail(email);
    if (!eCheck.ok || !eCheck.value) {
      setError(t(eCheck.errorCode ?? 'err_email_invalid'));
      return;
    }
    setBusy(true);
    try {
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: eCheck.value,
        password,
      });
      if (authErr) {
        setError(authErr.message);
      } else {
        router.replace('/(tabs)');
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
          <View style={styles.langRow}>
            {LANGUAGE_OPTIONS.map((opt) => (
              <Pressable
                key={opt.code}
                onPress={() => setLanguage(opt.code)}
                style={[styles.langChip, lang === opt.code && styles.langChipActive]}
              >
                <Text style={[styles.langChipText, lang === opt.code && styles.langChipTextActive]}>
                  {opt.nativeName}
                </Text>
              </Pressable>
            ))}
          </View>

          <Image source={require('../../assets/icon.png')} style={styles.logo} />
          <Text style={styles.title}>{t('auth_login_title')}</Text>
          <Text style={styles.sub}>{t('auth_login_subtitle')}</Text>

          {error ? <Text style={styles.err}>{error}</Text> : null}

          <View style={styles.form}>
            <Text style={styles.label}>{t('auth_email')}</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="you@example.com"
              placeholderTextColor="#6B707C"
              style={styles.input}
            />

            <Text style={styles.label}>{t('auth_password')}</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              placeholder="••••••••"
              placeholderTextColor="#6B707C"
              style={styles.input}
            />

            <Link href="/(auth)/reset-password" style={styles.linkRight}>
              {t('auth_forgot_password')}
            </Link>

            <Pressable onPress={onLogin} disabled={busy} style={[styles.btn, busy && { opacity: 0.6 }]}>
              <Text style={styles.btnText}>{busy ? t('status_loading') : t('action_sign_in')}</Text>
            </Pressable>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>{t('auth_no_account')} </Text>
              <Link href="/(auth)/register" style={styles.footerLink}>
                {t('action_create_account')}
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: brandColors.obsidian },
  container: { flexGrow: 1, padding: 24, justifyContent: 'center', alignItems: 'center' },
  langRow: { flexDirection: 'row', gap: 8, marginBottom: 24 },
  langChip: { borderRadius: 999, borderWidth: 1, borderColor: brandColors.obsidianBorder, paddingHorizontal: 12, paddingVertical: 6 },
  langChipActive: { backgroundColor: brandColors.gold, borderColor: brandColors.gold },
  langChipText: { color: '#A4A9B6', fontSize: 12, fontWeight: '600' },
  langChipTextActive: { color: brandColors.obsidian },
  logo: { width: 72, height: 72, borderRadius: 18, marginBottom: 14 },
  title: { fontSize: 26, fontWeight: '700', color: brandColors.ivory },
  sub: { fontSize: 13, color: '#A4A9B6', textAlign: 'center', marginTop: 6, marginBottom: 18 },
  err: { width: '100%', backgroundColor: '#450A0A', color: '#FCA5A5', padding: 12, borderRadius: 12, fontSize: 13, marginBottom: 12 },
  form: { width: '100%', gap: 10 },
  label: { color: '#C8CCD6', fontSize: 12, fontWeight: '600', marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: brandColors.obsidianBorder,
    backgroundColor: brandColors.obsidianSoft,
    color: brandColors.ivory,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  linkRight: { alignSelf: 'flex-end', color: brandColors.gold, fontSize: 12, fontWeight: '600', marginVertical: 4 },
  btn: { borderRadius: 999, backgroundColor: brandColors.gold, paddingVertical: 14, alignItems: 'center', marginTop: 6 },
  btnText: { color: brandColors.obsidian, fontSize: 15, fontWeight: '700' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 14 },
  footerText: { color: '#A4A9B6', fontSize: 13 },
  footerLink: { color: brandColors.gold, fontSize: 13, fontWeight: '700' },
});
