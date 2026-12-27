import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';
import { brandColors } from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';

export default function IndexGate() {
  const { ready, onboardingDone, userId } = useMobile();

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={brandColors.gold} />
      </View>
    );
  }

  if (!onboardingDone) {
    return <Redirect href="/onboarding" />;
  }
  if (!userId) {
    return <Redirect href="/(auth)/login" />;
  }
  return <Redirect href="/(tabs)" />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brandColors.obsidian,
  },
});
