import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { brandColors } from '@tigomara/shared';
import { MobileProvider } from '@/lib/AppContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <MobileProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: brandColors.obsidianSoft },
            headerTintColor: brandColors.goldHighlight,
            headerTitleStyle: { fontWeight: '700', color: brandColors.ivory },
            contentStyle: { backgroundColor: brandColors.obsidian },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)/login" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)/register" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)/reset-password" options={{ title: 'Reset Password' }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="wallets" options={{ title: 'Wallets' }} />
          <Stack.Screen name="savings" options={{ title: 'Savings' }} />
          <Stack.Screen name="budgets" options={{ title: 'Budgets' }} />
          <Stack.Screen name="reports" options={{ title: 'Reports' }} />
          <Stack.Screen name="scanner" options={{ title: 'Receipt Scanner' }} />
          <Stack.Screen name="categories" options={{ title: 'Categories' }} />
          <Stack.Screen name="recurring" options={{ title: 'Recurring' }} />
          <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
          <Stack.Screen name="account" options={{ title: 'Account' }} />
        </Stack>
      </MobileProvider>
    </SafeAreaProvider>
  );
}
