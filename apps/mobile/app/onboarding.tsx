import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { brandColors, LANGUAGE_OPTIONS, type LanguageCode } from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';

export default function OnboardingScreen() {
  const router = useRouter();
  const { lang, setLanguage, completeOnboarding, t } = useMobile();
  const [selected, setSelected] = useState<LanguageCode>(lang);

  async function onPick(code: LanguageCode) {
    setSelected(code);
    await setLanguage(code);
  }

  async function onContinue() {
    await completeOnboarding(selected);
    router.replace('/(auth)/login');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Image source={require('../assets/icon.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.brand}>TIGOMARA</Text>
        <Text style={styles.tagline}>{t('brand_tagline')}</Text>

        <Text style={styles.title}>{t('onboarding_title')}</Text>
        <Text style={styles.subtitle}>{t('onboarding_subtitle')}</Text>

        <View style={styles.langList}>
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = selected === opt.code;
            return (
              <Pressable
                key={opt.code}
                onPress={() => onPick(opt.code)}
                style={[styles.langCard, active && styles.langCardActive]}
              >
                <Text style={[styles.langNative, active && styles.langNativeActive]}>
                  {opt.nativeName}
                </Text>
                <Text style={styles.langSub}>{opt.englishName}</Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable onPress={onContinue} style={styles.cta}>
          <Text style={styles.ctaText}>{t('action_continue')}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: brandColors.obsidian },
  container: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 },
  logo: { width: 96, height: 96, borderRadius: 22 },
  brand: { fontSize: 22, fontWeight: '800', letterSpacing: 4, color: brandColors.ivory },
  tagline: { fontSize: 13, fontWeight: '600', color: brandColors.gold, marginBottom: 12 },
  title: { fontSize: 24, fontWeight: '700', color: brandColors.ivory, textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#A4A9B6', textAlign: 'center', lineHeight: 20 },
  langList: { width: '100%', gap: 10, marginTop: 12 },
  langCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: brandColors.obsidianBorder,
    backgroundColor: brandColors.obsidianSoft,
    padding: 16,
  },
  langCardActive: { borderColor: brandColors.gold, backgroundColor: '#252116' },
  langNative: { fontSize: 17, fontWeight: '700', color: brandColors.ivory },
  langNativeActive: { color: brandColors.goldHighlight },
  langSub: { fontSize: 12, color: '#A4A9B6', marginTop: 2 },
  cta: {
    width: '100%',
    borderRadius: 999,
    backgroundColor: brandColors.gold,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 16,
  },
  ctaText: { fontSize: 15, fontWeight: '700', color: brandColors.obsidian },
});
